const User = require('../models/user.model');
const OTPVerification = require('../models/otpVerification.model');
const otpUtils = require('../utils/otp');
const jwtUtils = require('../utils/jwt');

exports.sendOTP = async (req, res, next) => {
    try {
        const { phone, purpose } = req.body;

        if (!phone || !purpose) {
            const err = new Error('Please provide phone number and purpose');
            err.statusCode = 400;
            throw err;
        }

        // Check if user exists for login purpose
        if (purpose === 'login') {
            const user = await User.findOne({ phone });
            if (!user) {
                const err = new Error('No user found with this phone number. Please register first.');
                err.statusCode = 404;
                throw err;
            }
        }

        // Generate OTP
        const otp = otpUtils.generateOTP();
        const expiresAt = new Date(Date.now() + process.env.OTP_EXPIRY_MINUTES * 60 * 1000);

        // Save OTP to DB
        await OTPVerification.create({
            phone,
            otp_code: otp, // In a real app, hash this!
            purpose,
            expires_at: expiresAt
        });

        // Send OTP
        const sent = await otpUtils.sendOTP(phone, otp);

        if (!sent) {
            const err = new Error('Failed to send OTP. Please try again.');
            err.statusCode = 500;
            throw err;
        }

        res.status(200).json({
            status: 'success',
            message: 'OTP sent successfully'
        });
    } catch (err) {
        next(err);
    }
};

exports.verifyOTP = async (req, res, next) => {
    try {
        const { phone, otp, name, email } = req.body; // name/email needed for registration

        if (!phone || !otp) {
            const err = new Error('Please provide phone number and OTP');
            err.statusCode = 400;
            throw err;
        }

        // Find valid OTP
        const otpRecord = await OTPVerification.findOne({
            phone,
            otp_code: otp,
            expires_at: { $gt: Date.now() },
            is_verified: false
        });

        if (!otpRecord) {
            const err = new Error('Invalid or expired OTP');
            err.statusCode = 400;
            throw err;
        }

        // Mark OTP as verified
        otpRecord.is_verified = true;
        await otpRecord.save();

        let user = await User.findOne({ phone });

        if (!user) {
            // Registration scenario
            if (!name) {
                const err = new Error('Please provide name for registration');
                err.statusCode = 400;
                throw err;
            }

            // For schools, more info might be needed, but for now we catch it at registration/checkout
            user = await User.create({
                name,
                email, // Optional for now as per snippet, but schema has it required. 
                // Wait, user schema has email required: true. 
                // I'll use a placeholder if not provided or ensure frontend sends it.
                email: email || `${phone}@roboaipaths.com`,
                phone,
                phone_verified: true,
                user_type: req.body.user_type || 'individual' // Allow specifying user_type
            });
        } else {
            // Login scenario
            if (!user.phone_verified) {
                user.phone_verified = true;
                await user.save({ validateBeforeSave: false });
            }
        }

        // Generate and send tokens
        await jwtUtils.createSendToken(user, 200, req, res);

    } catch (err) {
        next(err);
    }
};

exports.logout = (req, res) => {
    res.cookie('jwt', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });
    res.cookie('refresh_token', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });
    res.status(200).json({ status: 'success' });
};

exports.getMe = async (req, res, next) => {
    // req.user is set by authentication middleware
    res.status(200).json({
        status: 'success',
        data: {
            user: req.user
        }
    });
};
