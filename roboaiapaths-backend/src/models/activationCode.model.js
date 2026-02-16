const mongoose = require('mongoose');

const activationCodeSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: [true, 'Please provide an activation code'],
            unique: true,
            trim: true
        },
        kit_type: {
            type: String,
            required: [true, 'Please provide the kit type'],
            trim: true
        },
        assigned_course_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Course',
            required: [true, 'Code must be assigned to a course']
        },
        code_type: {
            type: String,
            enum: ['single_use', 'multi_use'],
            default: 'single_use'
        },
        max_uses: {
            type: Number,
            default: 1
        },
        current_uses: {
            type: Number,
            default: 0
        },
        is_active: {
            type: Boolean,
            default: true
        },
        expires_at: {
            type: Date
        },
        transferred_to_school: {
            type: mongoose.Schema.ObjectId,
            ref: 'User'
        },
        created_by: {
            type: mongoose.Schema.ObjectId,
            ref: 'User'
        }
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

activationCodeSchema.index({ code: 1 });

const ActivationCode = mongoose.model('ActivationCode', activationCodeSchema);
module.exports = ActivationCode;
