const Payment = require('../models/payment.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const payuUtils = require('../utils/payu');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const { v4: uuidv4 } = require('uuid');

exports.initiatePayment = catchAsync(async (req, res, next) => {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);

    if (!course) {
        return next(new AppError('Course not found', 404));
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
        user_id: req.user.id,
        course_id: courseId,
        is_active: true
    });

    if (existingEnrollment) {
        return next(new AppError('You are already enrolled in this course', 400));
    }

    const txnid = uuidv4().replace(/-/g, '').substring(0, 20); // PayU often prefers shorter IDs or specific format
    const amount = course.final_price;
    const productinfo = `Course: ${course.title}`;
    const firstname = req.user.name.split(' ')[0];
    const email = req.user.email;

    // Create pending payment record
    const payment = await Payment.create({
        user_id: req.user.id,
        course_id: courseId,
        order_id: txnid,
        amount: amount,
        payment_status: 'pending'
    });

    const params = {
        key: process.env.PAYU_MERCHANT_KEY,
        txnid: txnid,
        amount: amount,
        productinfo: productinfo,
        firstname: firstname,
        email: email
    };

    const hash = payuUtils.generateHash(params, process.env.PAYU_MERCHANT_SALT);

    res.status(200).json({
        status: 'success',
        paymentParams: {
            ...params,
            hash,
            surl: process.env.PAYU_SUCCESS_URL,
            furl: process.env.PAYU_FAILURE_URL,
            phone: req.user.phone,
            service_provider: 'payu_paisa'
        }
    });
});

exports.verifyPayment = catchAsync(async (req, res, next) => {
    const { txnid, status, amount, hash } = req.body; // PayU sends response in body via POST callback

    // Find payment
    const payment = await Payment.findOne({ order_id: txnid });
    if (!payment) {
        return next(new AppError('Payment record not found', 404));
    }

    // Verify Hash
    if (!payuUtils.verifyHash(req.body, process.env.PAYU_MERCHANT_SALT)) {
        payment.payment_status = 'failed';
        payment.payment_response = req.body;
        await payment.save();
        return next(new AppError('Payment verification failed: Invalid Hash', 400));
    }

    if (status === 'success') {
        payment.payment_status = 'success';
        payment.payu_payment_id = req.body.mihpayid;
        payment.payment_response = req.body;
        await payment.save();

        // Create Enrollment
        await Enrollment.create({
            user_id: payment.user_id,
            course_id: payment.course_id,
            payment_id: payment._id,
            is_active: true
        });

        // Redirect or JSON?
        // Since this is SURL callback, we usually redirect to frontend success page
        // But if frontend handles it via API call (headless), we return JSON.
        // Assuming PayU posts directly to backend (Server-to-Server) -> we can't redirect USER browser easily if it's a background call.
        // BUT normally PayU Client-side flow: Browser posts to PayU -> PayU posts to Backend -> Backend redirects Browser.

        const redirectUrl = `${process.env.FRONTEND_URL}/payment/success?txnid=${txnid}`;
        return res.redirect(redirectUrl);
    } else {
        payment.payment_status = 'failed';
        payment.payment_response = req.body;
        await payment.save();

        const redirectUrl = `${process.env.FRONTEND_URL}/payment/failed?txnid=${txnid}`;
        return res.redirect(redirectUrl);
    }
});

exports.getInvoice = catchAsync(async (req, res, next) => {
    const { orderId } = req.params;
    const payment = await Payment.findOne({ order_id: orderId, user_id: req.user.id })
        .populate('course_id', 'title price final_price');

    if (!payment) return next(new AppError('Invoice not found', 404));

    // For now, return JSON for the frontend to render as PDF/UI
    res.status(200).json({
        status: 'success',
        data: {
            invoiceNumber: `INV-${payment.order_id}`,
            date: payment.created_at,
            customer: {
                name: req.user.name,
                email: req.user.email,
                phone: req.user.phone
            },
            item: {
                name: payment.course_id.title,
                amount: payment.amount
            },
            status: payment.payment_status
        }
    });
});
