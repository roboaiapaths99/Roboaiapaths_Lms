const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// Get admin dashboard stats
exports.getStats = catchAsync(async (req, res, next) => {
    const [userCount, courseCount, enrollmentCount, recentUsers, recentEnrollments] = await Promise.all([
        User.countDocuments(),
        Course.countDocuments(),
        Enrollment.countDocuments(),
        User.find().sort({ created_at: -1 }).limit(5).select('name email phone created_at'),
        Enrollment.find().sort({ enrolled_at: -1 }).limit(5)
            .populate('user_id', 'name email')
            .populate('course_id', 'title final_price')
    ]);

    // Calculate Total Revenue & Revenue Trend
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1); // Start of month

    const revenueStats = await Enrollment.aggregate([
        {
            $lookup: {
                from: 'courses',
                localField: 'course_id',
                foreignField: '_id',
                as: 'course'
            }
        },
        { $unwind: '$course' },
        {
            $group: {
                _id: null,
                totalRevenue: { $sum: '$course.final_price' }
            }
        }
    ]);

    const totalRevenue = revenueStats[0]?.totalRevenue || 0;

    // Enrollment Trend (Last 6 Months)
    const enrollmentTrends = await Enrollment.aggregate([
        { $match: { enrolled_at: { $gte: sixMonthsAgo } } },
        {
            $group: {
                _id: { $month: '$enrolled_at' },
                month: { $first: { $dateToString: { format: "%b", date: "$enrolled_at" } } },
                count: { $sum: 1 }
            }
        },
        { $sort: { '_id': 1 } }
    ]);

    // Revenue Trend (Last 6 Months)
    const revenueTrends = await Enrollment.aggregate([
        { $match: { enrolled_at: { $gte: sixMonthsAgo } } },
        {
            $lookup: {
                from: 'courses',
                localField: 'course_id',
                foreignField: '_id',
                as: 'course'
            }
        },
        { $unwind: '$course' },
        {
            $group: {
                _id: { $month: '$enrolled_at' },
                month: { $first: { $dateToString: { format: "%b", date: "$enrolled_at" } } },
                revenue: { $sum: '$course.final_price' }
            }
        },
        { $sort: { '_id': 1 } }
    ]);

    res.status(200).json({
        status: 'success',
        data: {
            stats: {
                users: userCount,
                courses: courseCount,
                enrollments: enrollmentCount,
                revenue: totalRevenue
            },
            trends: {
                enrollments: enrollmentTrends,
                revenue: revenueTrends
            },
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
