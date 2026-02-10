const express = require('express');
const courseController = require('../controllers/courseController');
const authMiddleware = require('../middleware/auth.middleware');
const sectionRouter = require('./section.routes');

const router = express.Router();

router.use('/:courseId/sections', sectionRouter);

router
    .route('/')
    .get(courseController.getAllCourses)
    .post(
        authMiddleware.protect,
        authMiddleware.restrictTo('admin'),
        courseController.createCourse
    );

router
    .route('/by-id/:id')
    .get(courseController.getCourseById);

router
    .route('/:slug')
    .get(courseController.getCourse);

router
    .route('/:id')
    .patch(
        authMiddleware.protect,
        authMiddleware.restrictTo('admin'),
        courseController.updateCourse
    )
    .delete(
        authMiddleware.protect,
        authMiddleware.restrictTo('admin'),
        courseController.deleteCourse
    );

module.exports = router;
