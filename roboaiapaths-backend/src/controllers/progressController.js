const Progress = require('../models/progress.model');
const Enrollment = require('../models/enrollment.model');
const Lesson = require('../models/lesson.model');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

exports.getCourseProgress = catchAsync(async (req, res, next) => {
    const { courseId } = req.params;

    // Verify enrollment first
    const enrollment = await Enrollment.findOne({
        user_id: req.user.id,
        course_id: courseId,
        is_active: true
    });

    if (!enrollment) {
        return next(new AppError('You are not enrolled in this course', 403));
    }

    const progress = await Progress.find({
        user_id: req.user.id,
        course_id: courseId
    });

    res.status(200).json({
        status: 'success',
        results: progress.length,
        data: {
            progress
        }
    });
});

exports.updateLessonProgress = catchAsync(async (req, res, next) => {
    const { courseId, lessonId } = req.params;
    const { watched_seconds, total_duration, is_completed } = req.body;

    // Check enrollment
    const enrollment = await Enrollment.findOne({
        user_id: req.user.id,
        course_id: courseId,
        is_active: true
    });

    if (!enrollment) {
        return next(new AppError('You are not enrolled in this course', 403));
    }

    let progress = await Progress.findOne({
        user_id: req.user.id,
        lesson_id: lessonId
    });

    if (!progress) {
        progress = await Progress.create({
            user_id: req.user.id,
            course_id: courseId,
            lesson_id: lessonId,
            watched_seconds,
            total_duration,
            is_completed
        });
    } else {
        progress.watched_seconds = watched_seconds;
        if (total_duration) progress.total_duration = total_duration;
        if (is_completed !== undefined) progress.is_completed = is_completed;
        progress.last_watched_at = Date.now();
        await progress.save();
    }

    // Update total course progress percent in Enrollment
    if (is_completed) {
        const totalLessons = await Lesson.countDocuments({ course_id: courseId, is_active: true });
        const completedLessons = await Progress.countDocuments({
            user_id: req.user.id,
            course_id: courseId,
            is_completed: true
        });

        const percent = Math.round((completedLessons / totalLessons) * 100);
        enrollment.progress_percent = percent;
        if (percent === 100 && !enrollment.completed_at) {
            enrollment.completed_at = Date.now();
        }
        await enrollment.save();
    }

    res.status(200).json({
        status: 'success',
        data: {
            progress
        }
    });
});
