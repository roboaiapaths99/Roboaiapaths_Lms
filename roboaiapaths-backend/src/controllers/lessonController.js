const Lesson = require('../models/lesson.model');
const Section = require('../models/section.model');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

exports.createLesson = catchAsync(async (req, res, next) => {
    if (!req.body.section_id) req.body.section_id = req.params.sectionId;

    // Also need course_id. Fetch from section if not provided.
    if (!req.body.course_id) {
        const section = await Section.findById(req.body.section_id);
        if (!section) return next(new AppError('Section not found', 404));
        req.body.course_id = section.course_id;
    }

    const newLesson = await Lesson.create(req.body);

    res.status(201).json({
        status: 'success',
        data: {
            lesson: newLesson
        }
    });
});

exports.getAllLessons = catchAsync(async (req, res, next) => {
    let filter = {};
    if (req.params.sectionId) filter = { section_id: req.params.sectionId };

    const lessons = await Lesson.find(filter).sort('order');

    res.status(200).json({
        status: 'success',
        results: lessons.length,
        data: {
            lessons
        }
    });
});

exports.getLesson = catchAsync(async (req, res, next) => {
    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
        return next(new AppError('No lesson found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            lesson
        }
    });
});

exports.updateLesson = catchAsync(async (req, res, next) => {
    const lesson = await Lesson.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    if (!lesson) {
        return next(new AppError('No lesson found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            lesson
        }
    });
});

exports.deleteLesson = catchAsync(async (req, res, next) => {
    const lesson = await Lesson.findByIdAndDelete(req.params.id);

    if (!lesson) {
        return next(new AppError('No lesson found with that ID', 404));
    }

    res.status(204).json({
        status: 'success',
        data: null
    });
});

exports.reorderLessons = catchAsync(async (req, res, next) => {
    const { lessons } = req.body;

    const updates = lessons.map(lesson => {
        return Lesson.findByIdAndUpdate(lesson.id, { order: lesson.order });
    });

    await Promise.all(updates);

    res.status(200).json({
        status: 'success',
        message: 'Lessons reordered successfully'
    });
});
