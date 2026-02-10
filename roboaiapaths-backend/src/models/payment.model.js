const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true
        },
        course_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Course',
            required: true
        },
        order_id: {
            type: String,
            unique: true,
            required: true
        },
        payu_payment_id: String,
        payu_txn_id: String,
        amount: {
            type: Number,
            required: true
        },
        discount: {
            type: Number,
            default: 0
        },
        final_amount: Number,
        coupon_code: String,
        payment_method: String,
        payment_status: {
            type: String,
            enum: ['pending', 'success', 'failed', 'refunded'],
            default: 'pending'
        },
        payment_response: Object,
        invoice_url: String,
        refund_amount: Number,
        refunded_at: Date
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

paymentSchema.index({ order_id: 1 });
paymentSchema.index({ user_id: 1 });

const Payment = mongoose.model('Payment', paymentSchema);
module.exports = Payment;
