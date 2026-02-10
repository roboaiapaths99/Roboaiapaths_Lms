const express = require('express');
const Enrollment = require('../models/enrollment.model');
const Course = require('../models/course.model');
const Progress = require('../models/progress.model');
const Lesson = require('../models/lesson.model');
const Section = require('../models/section.model');
const authMiddleware = require('../middleware/auth.middleware');
const catchAsync = require('../utils/catchAsync');

const router = express.Router();

router.use(authMiddleware.protect);

// Get my enrollments
router.get('/my', catchAsync(async (req, res) => {
    const enrollments = await Enrollment.find({
        user_id: req.user.id,
        is_active: true
    }).populate('course_id');

    res.status(200).json({
        status: 'success',
        results: enrollments.length,
        data: { enrollments }
    });
}));

// Check enrollment for specific course
router.get('/check/:courseId', catchAsync(async (req, res) => {
    const enrollment = await Enrollment.findOne({
        user_id: req.user.id,
        course_id: req.params.courseId,
        is_active: true
    });

    res.status(200).json({
        status: 'success',
        data: {
            enrolled: !!enrollment,
            enrollment
        }
    });
}));

// Dev Mode: Instant enrollment (skip payment)
router.post('/dev-enroll', catchAsync(async (req, res) => {
    const { courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
        return res.status(404).json({ status: 'fail', message: 'Course not found' });
    }

    // Check if already enrolled
    const existing = await Enrollment.findOne({
        user_id: req.user.id,
        course_id: courseId
    });

    if (existing) {
        return res.status(200).json({
            status: 'success',
            message: 'Already enrolled',
            data: { enrollment: existing }
        });
    }

    const enrollment = await Enrollment.create({
        user_id: req.user.id,
        course_id: courseId,
        is_active: true,
        progress_percent: 0
    });

    // Increment enrollment count
    await Course.findByIdAndUpdate(courseId, { $inc: { enrollment_count: 1 } });

    res.status(201).json({
        status: 'success',
        data: { enrollment }
    });
}));

// Get course content for enrolled user (sections + lessons + progress)
router.get('/course-content/:courseId', catchAsync(async (req, res) => {
    const { courseId } = req.params;

    // Verify enrollment
    const enrollment = await Enrollment.findOne({
        user_id: req.user.id,
        course_id: courseId,
        is_active: true
    });

    if (!enrollment) {
        return res.status(403).json({ status: 'fail', message: 'Not enrolled' });
    }

    const course = await Course.findById(courseId);
    const sections = await Section.find({ course_id: courseId }).sort('order');
    const lessons = await Lesson.find({ course_id: courseId, is_active: true }).sort('order');
    const progress = await Progress.find({ user_id: req.user.id, course_id: courseId });

    // Build curriculum with progress
    const sectionsWithLessons = sections.map(section => {
        const sectionObj = section.toObject();
        sectionObj.lessons = lessons
            .filter(l => l.section_id.toString() === section._id.toString())
            .map(l => {
                const lessonObj = l.toObject();
                const lessonProgress = progress.find(p => p.lesson_id.toString() === l._id.toString());
                lessonObj.progress = lessonProgress || null;
                lessonObj.is_completed = lessonProgress?.is_completed || false;
                return lessonObj;
            });
        return sectionObj;
    });

    res.status(200).json({
        status: 'success',
        data: {
            course,
            enrollment,
            sections: sectionsWithLessons,
            totalLessons: lessons.length,
            completedLessons: progress.filter(p => p.is_completed).length
        }
    });
}));

// Update lesson progress
router.post('/progress/:courseId/:lessonId', catchAsync(async (req, res) => {
    const { courseId, lessonId } = req.params;
    const { watched_seconds, total_duration, is_completed } = req.body;

    let progress = await Progress.findOne({
        user_id: req.user.id,
        lesson_id: lessonId
    });

    if (!progress) {
        progress = await Progress.create({
            user_id: req.user.id,
            course_id: courseId,
            lesson_id: lessonId,
            watched_seconds: watched_seconds || 0,
            total_duration,
            is_completed: is_completed || false
        });
    } else {
        if (watched_seconds !== undefined) progress.watched_seconds = watched_seconds;
        if (total_duration) progress.total_duration = total_duration;
        if (is_completed !== undefined) progress.is_completed = is_completed;
        progress.last_watched_at = Date.now();
        await progress.save();
    }

    // Update overall enrollment progress
    const totalLessons = await Lesson.countDocuments({ course_id: courseId, is_active: true });
    const completedLessons = await Progress.countDocuments({
        user_id: req.user.id,
        course_id: courseId,
        is_completed: true
    });

    const percent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    await Enrollment.findOneAndUpdate(
        { user_id: req.user.id, course_id: courseId },
        {
            progress_percent: percent,
            ...(percent === 100 ? { completed_at: Date.now() } : {})
        }
    );

    res.status(200).json({
        status: 'success',
        data: {
            progress,
            courseProgress: percent,
            completedLessons,
            totalLessons
        }
    });
}));

module.exports = router;
