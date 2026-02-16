const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const ActivationCode = require('../models/activationCode.model');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// Get all activation codes (Admin only)
exports.getAllCodes = catchAsync(async (req, res, next) => {
    const page = req.query.page * 1 || 1;
    const limit = req.query.limit * 1 || 100;
    const skip = (page - 1) * limit;

    const codes = await ActivationCode.find()
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .populate('assigned_course_id', 'title')
        .populate('created_by', 'name');

    const total = await ActivationCode.countDocuments();

    res.status(200).json({
        status: 'success',
        results: codes.length,
        total,
        data: {
            codes
        }
    });
});

// Deactivate activation code
exports.deactivateCode = catchAsync(async (req, res, next) => {
    const code = await ActivationCode.findByIdAndUpdate(req.params.id, {
        is_active: false
    }, { new: true });

    if (!code) return next(new AppError('No code found with that ID', 404));

    res.status(200).json({
        status: 'success',
        data: { code }
    });
});

// Transfer code to different course
exports.transferCode = catchAsync(async (req, res, next) => {
    const { courseId } = req.body;

    const code = await ActivationCode.findByIdAndUpdate(req.params.id, {
        assigned_course_id: courseId
    }, { new: true });

    if (!code) return next(new AppError('No code found with that ID', 404));

    res.status(200).json({
        status: 'success',
        data: { code }
    });
});

// Enhanced Stats with Code Analytics
exports.getStats = catchAsync(async (req, res, next) => {
    // Basic Counts
    const [userCount, courseCount, enrollmentCount, codeCount] = await Promise.all([
        User.countDocuments(),
        Course.countDocuments(),
        Enrollment.countDocuments(),
        ActivationCode.countDocuments()
    ]);

    // Code specific analytics
    const codeStats = await ActivationCode.aggregate([
        {
            $group: {
                _id: null,
                totalCodes: { $sum: 1 },
                activeCodes: { $sum: { $cond: ["$is_active", 1, 0] } },
                totalRedemptions: { $sum: "$current_uses" },
                totalMaxUses: { $sum: "$max_uses" }
            }
        }
    ]);

    // Revenue tracking (School vs Individual logic)
    const revenueStats = await Enrollment.aggregate([
        {
            $group: {
                _id: "$enrollment_type",
                count: { $sum: 1 },
                revenue: { $sum: "$amount_paid" }
            }
        }
    ]);

    const totalRevenue = revenueStats.reduce((acc, curr) => acc + (curr.revenue || 0), 0);

    // --- TRENDS (Last 6 months) ---
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const enrollmentTrends = await Enrollment.aggregate([
        { $match: { enrolled_at: { $gte: sixMonthsAgo } } },
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m", date: "$enrolled_at" } },
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, month: "$_id", count: 1 } }
    ]);

    const revenueTrends = await Enrollment.aggregate([
        { $match: { enrolled_at: { $gte: sixMonthsAgo } } },
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m", date: "$enrolled_at" } },
                revenue: { $sum: { $ifNull: ["$amount_paid", 0] } }
            }
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, month: "$_id", revenue: 1 } }
    ]);

    // Recent Activity
    const recentUsers = await User.find().sort({ created_at: -1 }).limit(5).select('name email phone user_type created_at');
    const recentEnrollments = await Enrollment.find().sort({ enrolled_at: -1 }).limit(5)
        .populate('user_id', 'name email user_type')
        .populate('course_id', 'title final_price');

    res.status(200).json({
        status: 'success',
        data: {
            stats: {
                users: userCount,
                courses: courseCount,
                enrollments: enrollmentCount,
                revenue: totalRevenue,
                codes: {
                    total: codeCount,
                    active: codeStats[0]?.activeCodes || 0,
                    redemptions: codeStats[0]?.totalRedemptions || 0
                }
            },
            trends: {
                enrollments: enrollmentTrends,
                revenue: revenueTrends
            },
            revenueSummary: revenueStats,
            recentUsers,
            recentEnrollments
        }
    });
});

// Get all users (Admin only)
exports.getAllUsers = catchAsync(async (req, res, next) => {
    const page = req.query.page * 1 || 1;
    const limit = req.query.limit * 1 || 20;
    const skip = (page - 1) * limit;

    const users = await User.find()
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .select('-password');

    const total = await User.countDocuments();

    res.status(200).json({
        status: 'success',
        results: users.length,
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        data: {
            users
        }
    });
});

// Get single user
exports.getUser = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
        return next(new AppError('No user found with that ID', 404));
    }

    // Get user's enrollments
    const enrollments = await Enrollment.find({ user_id: user._id })
        .populate('course_id', 'title thumbnail_url');

    res.status(200).json({
        status: 'success',
        data: {
            user,
            enrollments
        }
    });
});

// Update user role (Admin only)
exports.updateUserRole = catchAsync(async (req, res, next) => {
    const { role } = req.body;

    if (!['student', 'admin'].includes(role)) {
        return next(new AppError('Invalid role. Must be student or admin', 400));
    }

    const user = await User.findByIdAndUpdate(
        req.params.id,
        { role },
        { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
        return next(new AppError('No user found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            user
        }
    });
});

// Delete user (Admin only)
exports.deleteUser = catchAsync(async (req, res, next) => {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
        return next(new AppError('No user found with that ID', 404));
    }

    // Also delete user's enrollments
    await Enrollment.deleteMany({ user_id: req.params.id });

    res.status(204).json({
        status: 'success',
        data: null
    });
});

// Get all enrollments with filters
exports.getAllEnrollments = catchAsync(async (req, res, next) => {
    const page = req.query.page * 1 || 1;
    const limit = req.query.limit * 1 || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.courseId) filter.course_id = req.query.courseId;
    if (req.query.userId) filter.user_id = req.query.userId;

    const enrollments = await Enrollment.find(filter)
        .sort({ enrolled_at: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user_id', 'name email phone')
        .populate('course_id', 'title slug');

    const total = await Enrollment.countDocuments(filter);

    res.status(200).json({
        status: 'success',
        results: enrollments.length,
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        data: {
            enrollments
        }
    });
});
