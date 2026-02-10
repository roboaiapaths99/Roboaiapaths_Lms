const mongoose = require('mongoose');

const otpVerificationSchema = new mongoose.Schema(
    {
        phone: {
            type: String,
            required: true
        },
        otp_code: {
            type: String,
            required: true
        },
        purpose: {
            type: String,
            enum: ['registration', 'login', 'password_reset'],
            required: true
        },
        is_verified: {
            type: Boolean,
            default: false
        },
        expires_at: {
            type: Date,
            required: true,
            index: { expires: 0 } // Auto-delete documents after this time
        },
        attempts: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

otpVerificationSchema.index({ phone: 1, purpose: 1 });

const OTPVerification = mongoose.model('OTPVerification', otpVerificationSchema);
module.exports = OTPVerification;
