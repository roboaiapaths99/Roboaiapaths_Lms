const crypto = require('crypto');
const ActivationCode = require('../models/activationCode.model');
const CodeRedemption = require('../models/codeRedemption.model');
const Enrollment = require('../models/enrollment.model');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// Helper to generate unique ID
const generateUniqueId = (length) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude ambiguous: 0,O,1,I
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

exports.generateCodes = catchAsync(async (req, res, next) => {
    const { prefix = 'ROBO', kitType, quantity, courseId, codeType, expiresAt, schoolId } = req.body;

    if (!kitType || !courseId || !quantity) {
        return next(new AppError('Please provide kitType, courseId and quantity', 400));
    }

    const codes = [];
    const codeData = {
        kit_type: kitType,
        assigned_course_id: courseId,
        is_active: true,
        expires_at: expiresAt,
        created_by: req.user._id,
        transferred_to_school: schoolId || null // Assign to school if provided
    };

    if (codeType === 'multi_use') {
        const uniqueId = generateUniqueId(6);
        const codeString = `${prefix}-${kitType}-${uniqueId}`;

        const code = await ActivationCode.create({
            ...codeData,
            code: codeString,
            code_type: 'multi_use',
            max_uses: quantity
        });

        codes.push(code.code);
    } else {
        for (let i = 0; i < quantity; i++) {
            const uniqueId = generateUniqueId(6);
            const codeString = `${prefix}-${kitType}-${uniqueId}`;

            const code = await ActivationCode.create({
                ...codeData,
                code: codeString,
                code_type: 'single_use',
                max_uses: 1
            });

            codes.push(code.code);
        }
    }

    res.status(201).json({
        status: 'success',
        results: codes.length,
        data: {
            codes
        }
    });
});

exports.getSchoolCodes = catchAsync(async (req, res, next) => {
    const codes = await ActivationCode.find({ transferred_to_school: req.user._id })
        .populate('assigned_course_id', 'title thumbnail_url')
        .sort('-created_at');

    res.status(200).json({
        status: 'success',
        results: codes.length,
        data: {
            codes
        }
    });
});

exports.validateCode = catchAsync(async (req, res, next) => {
    const { code, courseId } = req.body;

    const activationCode = await ActivationCode.findOne({
        code: code.toUpperCase(),
        is_active: true,
        assigned_course_id: courseId
    });

    if (!activationCode) {
        return next(new AppError('Invalid code or not for this course', 404));
    }

    if (activationCode.expires_at && new Date() > activationCode.expires_at) {
        return next(new AppError('Code has expired', 400));
    }

    if (activationCode.current_uses >= activationCode.max_uses) {
        return next(new AppError('Code has been fully redeemed', 400));
    }

    res.status(200).json({
        status: 'success',
        data: {
            valid: true,
            codeData: activationCode
        }
    });
});

exports.redeemCode = catchAsync(async (req, res, next) => {
    const { code, courseId } = req.body;
    const userId = req.user._id;

    // 1. Validate
    const activationCode = await ActivationCode.findOne({
        code: code.toUpperCase(),
        is_active: true,
        assigned_course_id: courseId
    });

    if (!activationCode) return next(new AppError('Invalid code', 404));
    if (activationCode.expires_at && new Date() > activationCode.expires_at) return next(new AppError('Code expired', 400));
    if (activationCode.current_uses >= activationCode.max_uses) return next(new AppError('Code fully redeemed', 400));

    // 2. Create enrollment
    const enrollment = await Enrollment.create({
        user_id: userId,
        course_id: courseId,
        enrollment_type: 'code_redemption',
        activation_code_id: activationCode._id,
        amount_paid: 0,
        enrolled_at: new Date()
    });

    // 3. Increment usage
    activationCode.current_uses += 1;
    await activationCode.save();

    // 4. Log redemption
    await CodeRedemption.create({
        code_id: activationCode._id,
        user_id: userId,
        redeemed_at: new Date(),
        ip_address: req.ip,
        device_info: req.headers['user-agent']
    });

    res.status(201).json({
        status: 'success',
        data: {
            enrollment
        }
    });
});

exports.deactivateCode = catchAsync(async (req, res, next) => {
    const code = await ActivationCode.findByIdAndUpdate(req.params.id, {
        is_active: false
    }, { new: true });

    if (!code) return next(new AppError('No code found', 404));

    res.status(200).json({
        status: 'success',
        data: { code }
    });
});

exports.transferCode = catchAsync(async (req, res, next) => {
    const { newCourseId } = req.body;

    const code = await ActivationCode.findByIdAndUpdate(req.params.id, {
        assigned_course_id: newCourseId
    }, { new: true });

    if (!code) return next(new AppError('No code found', 404));

    res.status(200).json({
        status: 'success',
        data: { code }
    });
});
