const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please tell us your name!'],
            trim: true
        },
        email: {
            type: String,
            required: [true, 'Please provide your email'],
            unique: true,
            lowercase: true,
            validate: [validator.isEmail, 'Please provide a valid email']
        },
        phone: {
            type: String,
            required: [true, 'Please provide your phone number'],
            unique: true
        },
        user_type: {
            type: String,
            enum: ['school', 'individual', 'admin'],
            default: 'individual'
        },
        school_name: {
            type: String,
            trim: true
        },
        contact_person: {
            type: String,
            trim: true
        },
        role: {
            type: String,
            enum: ['student', 'admin'],
            default: 'student'
        },
        password: {
            type: String,
            minlength: 8,
            select: false // Do not return password by default
        },
        profile_picture: {
            type: String,
            default: 'default.jpg'
        },
        is_active: {
            type: Boolean,
            default: true,
            select: false
        },
        email_verified: {
            type: Boolean,
            default: false
        },
        phone_verified: {
            type: Boolean,
            default: false
        },
        active_sessions: [
            {
                token: String,
                device_info: String,
                created_at: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

// Encrypt password before saving
userSchema.pre('save', async function (next) {
    // Only run this function if password was actually modified
    if (!this.isModified('password')) return next();

    // Hash the password with cost of 12
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Instance method to check password
userSchema.methods.correctPassword = async function (
    candidatePassword,
    userPassword
) {
    return await bcrypt.compare(candidatePassword, userPassword);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
