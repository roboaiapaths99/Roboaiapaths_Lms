const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: [true, 'Enrollment must belong to a user']
        },
        course_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Course',
            required: [true, 'Enrollment must belong to a course']
        },
        payment_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Payment'
        },
        enrollment_type: {
            type: String,
            enum: ['code_redemption', 'purchase'],
            default: 'purchase'
        },
        activation_code_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'ActivationCode'
        },
        amount_paid: {
            type: Number,
            default: 0
        },
        enrolled_at: {
            type: Date,
            default: Date.now
        },
        expires_at: {
            type: Date
        },
        is_active: {
            type: Boolean,
            default: true
        },
        progress_percent: {
            type: Number,
            default: 0
        },
        completed_at: Date,
        certificate_url: String
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

enrollmentSchema.index({ user_id: 1, course_id: 1 }, { unique: true });

const Enrollment = mongoose.model('Enrollment', enrollmentSchema);
module.exports = Enrollment;
