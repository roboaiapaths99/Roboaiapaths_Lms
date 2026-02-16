const jwt = require('jsonwebtoken');
const { promisify } = require('util');
const User = require('../models/user.model');

exports.protect = async (req, res, next) => {
    try {
        // 1) Getting token
        let token;
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            token = req.headers.authorization.split(' ')[1];
        } else if (req.cookies.jwt) {
            token = req.cookies.jwt;
        }

        if (!token) {
            const err = new Error('You are not logged in! Please log in to get access.');
            err.statusCode = 401;
            err.status = 'fail';
            throw err;
        }

        // DEV MODE BYPASS: If token starts with 'dev-token-', skip JWT verification
        if (token.startsWith('dev-token-') && process.env.NODE_ENV === 'development') {
            if (token === 'dev-token-admin-bypass') {
                req.user = {
                    id: '507f1f77bcf86cd799439012',
                    _id: '507f1f77bcf86cd799439012',
                    name: 'Dev Admin',
                    email: 'admin@roboaipaths.dev',
                    phone: '9999999999',
                    role: 'admin'
                };
            } else {
                req.user = {
                    id: '507f1f77bcf86cd799439011',
                    _id: '507f1f77bcf86cd799439011',
                    name: 'Dev Student',
                    email: 'student@roboaipaths.dev',
                    phone: '8888888888',
                    role: 'student'
                };
            }
            return next();
        }

        // 2) Verification token
        const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

        // 3) Check if user still exists
        const currentUser = await User.findById(decoded.id);
        if (!currentUser) {
            const err = new Error('The user belonging to this token does no longer exist.');
            err.statusCode = 401;
            err.status = 'fail';
            throw err;
        }

        // 4) Check if session is valid (2-Device Limit)
        // Skip for dev tokens
        if (!token.startsWith('dev-token-')) {
            const sessionValid = currentUser.active_sessions?.some(session => session.token === token);
            if (!sessionValid) {
                const err = new Error('Session expired. You have logged in from another device.');
                err.statusCode = 401;
                err.status = 'fail';
                throw err;
            }
        }

        req.user = currentUser;
        req.user.last_ip = req.ip; // Track last IP for anomaly detection
        next();
    } catch (err) {
        next(err);
    }
};

exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            const err = new Error('You do not have permission to perform this action');
            err.statusCode = 403;
            err.status = 'fail';
            return next(err);
        }
        next();
    };
};

// Check if user is enrolled in the course containing the lesson
exports.checkEnrollment = async (req, res, next) => {
    try {
        const { lessonId } = req.params;
        const Enrollment = require('../models/enrollment.model');
        const Lesson = require('../models/lesson.model');

        const lesson = await Lesson.findById(lessonId);
        if (!lesson) {
            const err = new Error('Lesson not found');
            err.statusCode = 404;
            return next(err);
        }

        // Admins can bypass enrollment check
        if (req.user.role === 'admin') return next();

        const enrollment = await Enrollment.findOne({
            user_id: req.user.id,
            course_id: lesson.course_id,
            is_active: true
        });

        if (!enrollment) {
            const err = new Error('Enrollment required to access this content');
            err.statusCode = 403;
            return next(err);
        }

        next();
    } catch (err) {
        next(err);
    }
};
