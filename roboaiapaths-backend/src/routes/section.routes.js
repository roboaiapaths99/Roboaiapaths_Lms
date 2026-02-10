const express = require('express');
const sectionController = require('../controllers/sectionController');
const authMiddleware = require('../middleware/auth.middleware');
const lessonRouter = require('./lesson.routes');

const router = express.Router({ mergeParams: true });

router.use('/:sectionId/lessons', lessonRouter);

// Protect all routes after this middleware
router.use(authMiddleware.protect);

router
    .route('/')
    .get(sectionController.getAllSections)
    .post(
        authMiddleware.restrictTo('admin'),
        sectionController.createSection
    );

router.put(
    '/reorder',
    authMiddleware.restrictTo('admin'),
    sectionController.reorderSections
);

router
    .route('/:id')
    .patch(
        authMiddleware.restrictTo('admin'),
        sectionController.updateSection
    )
    .delete(
        authMiddleware.restrictTo('admin'),
        sectionController.deleteSection
    );

module.exports = router;
