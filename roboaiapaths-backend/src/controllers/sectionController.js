const Section = require('../models/section.model');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

exports.createSection = catchAsync(async (req, res, next) => {
    // Allow nested routes
    if (!req.body.course_id) req.body.course_id = req.params.courseId;

    const newSection = await Section.create(req.body);

    res.status(201).json({
        status: 'success',
        data: {
            section: newSection
        }
    });
});

exports.getAllSections = catchAsync(async (req, res, next) => {
    let filter = {};
    if (req.params.courseId) filter = { course_id: req.params.courseId };

    const sections = await Section.find(filter).sort('order');

    res.status(200).json({
        status: 'success',
        results: sections.length,
        data: {
            sections
        }
    });
});

exports.updateSection = catchAsync(async (req, res, next) => {
    const section = await Section.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    if (!section) {
        return next(new AppError('No section found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            section
        }
    });
});

exports.deleteSection = catchAsync(async (req, res, next) => {
    const section = await Section.findByIdAndDelete(req.params.id);

    if (!section) {
        return next(new AppError('No section found with that ID', 404));
    }

    res.status(204).json({
        status: 'success',
        data: null
    });
});

exports.reorderSections = catchAsync(async (req, res, next) => {
    // Expect body to be [{id: '...', order: 1}, {id: '...', order: 2}]
    const { sections } = req.body;

    const updates = sections.map(section => {
        return Section.findByIdAndUpdate(section.id, { order: section.order });
    });

    await Promise.all(updates);

    res.status(200).json({
        status: 'success',
        message: 'Sections reordered successfully'
    });
});
