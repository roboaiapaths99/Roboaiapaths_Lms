const Enrollment = require('../models/enrollment.model');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

exports.getMyEnrollments = catchAsync(async (req, res, next) => {
    const enrollments = await Enrollment.find({ user_id: req.user.id })
        .populate({
            path: 'course_id',
            select: 'title thumbnail_url instructor'
        });

    res.status(200).json({
        status: 'success',
        results: enrollments.length,
        data: {
            enrollments
        }
    });
});

exports.getEnrollment = catchAsync(async (req, res, next) => {
    const enrollment = await Enrollment.findOne({
        user_id: req.user.id,
        course_id: req.params.courseId
    });

    if (!enrollment) {
        return next(new AppError('You are not enrolled in this course', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            enrollment
        }
    });
});

// Dev mode only
exports.devEnroll = catchAsync(async (req, res, next) => {
    const { courseId, courseIds } = req.body;

    const idsToEnroll = courseIds || (courseId ? [courseId] : []);

    if (idsToEnroll.length === 0) {
        return next(new AppError('No courses specified', 400));
    }

    const enrolledCourses = [];

    for (const id of idsToEnroll) {
        // Check if already enrolled
        const existing = await Enrollment.findOne({
            user_id: req.user.id,
            course_id: id,
            is_active: true
        });

        if (!existing) {
            const enrollment = await Enrollment.create({
                user_id: req.user.id,
                course_id: id,
                is_active: true,
                progress_percent: 0,
                enrolled_at: Date.now()
            });
            enrolledCourses.push(enrollment);
        }
    }

    res.status(201).json({
        status: 'success',
        data: {
            enrollments: enrolledCourses,
            message: `Successfully enrolled in ${enrolledCourses.length} courses`
        }
    });
});

// Admin only
exports.manualEnroll = catchAsync(async (req, res, next) => {
    const { userId, courseId } = req.body;

    const enrollment = await Enrollment.create({
        user_id: userId,
        course_id: courseId,
        is_active: true
    });

    res.status(201).json({
        status: 'success',
        data: {
            enrollment
        }
    });
});
