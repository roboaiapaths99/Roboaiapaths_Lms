const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: [true, 'Order must belong to a user']
        },
        course_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Course',
            required: [true, 'Order must follow a course']
        },
        transaction_id: {
            type: String,
            required: [true, 'Order must have a transaction ID'],
            unique: true
        },
        payment_id: {
            type: String
        },
        amount: {
            type: Number,
            required: [true, 'Order must have an amount']
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed'],
            default: 'pending'
        },
        payment_gateway: {
            type: String,
            default: 'PayU'
        },
        ip_address: String,
        device_info: String
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
