const express = require('express');
const progressController = require('../controllers/progressController');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware.protect);

router.get('/:courseId', progressController.getCourseProgress);
router.patch('/:courseId/lessons/:lessonId', progressController.updateLessonProgress);

module.exports = router;
