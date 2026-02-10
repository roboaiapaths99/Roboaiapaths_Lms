const Course = require('../models/course.model');
const Section = require('../models/section.model');
const Lesson = require('../models/lesson.model');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const APIFeatures = require('../utils/apiFeatures');

exports.getAllCourses = catchAsync(async (req, res, next) => {
    // Only show published courses for non-admin
    let filter = {};
    if (!req.headers.authorization || !req.headers.authorization.includes('admin')) {
        filter.is_published = true;
    }

    const features = new APIFeatures(Course.find(filter), req.query)
        .filter()
        .sort()
        .limitFields()
        .paginate();

    const courses = await features.query;

    res.status(200).json({
        status: 'success',
        results: courses.length,
        data: {
            courses
        }
    });
});

exports.getCourse = catchAsync(async (req, res, next) => {
    const course = await Course.findOne({ slug: req.params.slug });

    if (!course) {
        return next(new AppError('No course found with that slug', 404));
    }

    // Fetch sections with lessons
    const sections = await Section.find({ course_id: course._id }).sort('order');
    const sectionIds = sections.map(s => s._id);
    const lessons = await Lesson.find({ section_id: { $in: sectionIds } }).sort('order');

    // Group lessons by section
    const sectionsWithLessons = sections.map(section => {
        const sectionObj = section.toObject();
        sectionObj.lessons = lessons.filter(l => l.section_id.toString() === section._id.toString());
        return sectionObj;
    });

    res.status(200).json({
        status: 'success',
        data: {
            course,
            sections: sectionsWithLessons
        }
    });
});

exports.getCourseById = catchAsync(async (req, res, next) => {
    const course = await Course.findById(req.params.id);
    if (!course) {
        return next(new AppError('No course found with that ID', 404));
    }

    const sections = await Section.find({ course_id: course._id }).sort('order');
    const sectionIds = sections.map(s => s._id);
    const lessons = await Lesson.find({ section_id: { $in: sectionIds } }).sort('order');

    const sectionsWithLessons = sections.map(section => {
        const sectionObj = section.toObject();
        sectionObj.lessons = lessons.filter(l => l.section_id.toString() === section._id.toString());
        return sectionObj;
    });

    res.status(200).json({
        status: 'success',
        data: {
            course,
            sections: sectionsWithLessons
        }
    });
});

exports.createCourse = catchAsync(async (req, res, next) => {
    req.body.created_by = req.user.id;
    const newCourse = await Course.create(req.body);

    res.status(201).json({
        status: 'success',
        data: {
            course: newCourse
        }
    });
});

exports.updateCourse = catchAsync(async (req, res, next) => {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    if (!course) {
        return next(new AppError('No course found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            course
        }
    });
});

exports.deleteCourse = catchAsync(async (req, res, next) => {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
        return next(new AppError('No course found with that ID', 404));
    }

    // Also delete sections and lessons
    const sections = await Section.find({ course_id: req.params.id });
    const sectionIds = sections.map(s => s._id);
    await Lesson.deleteMany({ section_id: { $in: sectionIds } });
    await Section.deleteMany({ course_id: req.params.id });

    res.status(204).json({
        status: 'success',
        data: null
    });
});
