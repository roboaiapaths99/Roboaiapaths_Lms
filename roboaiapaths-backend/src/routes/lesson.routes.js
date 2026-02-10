const express = require('express');
const lessonController = require('../controllers/lessonController');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router({ mergeParams: true });

// Protect routes
router.use(authMiddleware.protect);

router
    .route('/')
    .get(lessonController.getAllLessons)
    .post(
        authMiddleware.restrictTo('admin'),
        lessonController.createLesson
    );

router.put(
    '/reorder',
    authMiddleware.restrictTo('admin'),
    lessonController.reorderLessons
);

router
    .route('/:id')
    .get(lessonController.getLesson)
    .patch(
        authMiddleware.restrictTo('admin'),
        lessonController.updateLesson
    )
    .delete(
        authMiddleware.restrictTo('admin'),
        lessonController.deleteLesson
    );

module.exports = router;
