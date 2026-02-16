const mongoose = require('mongoose');

const codeRedemptionSchema = new mongoose.Schema(
    {
        code_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'ActivationCode',
            required: [true, 'Redemption must be linked to a code']
        },
        user_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: [true, 'Redemption must belong to a user']
        },
        redeemed_at: {
            type: Date,
            default: Date.now
        },
        ip_address: {
            type: String
        },
        device_info: {
            type: String
        },
        device_fingerprint: {
            type: String
        }
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

const CodeRedemption = mongoose.model('CodeRedemption', codeRedemptionSchema);
module.exports = CodeRedemption;
