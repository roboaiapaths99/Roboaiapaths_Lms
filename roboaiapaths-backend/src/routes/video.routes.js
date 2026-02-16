const express = require('express');
const videoController = require('../controllers/videoController');
const authMiddleware = require('../middleware/auth.middleware');
const upload = require('../utils/upload');

const router = express.Router();

router.use(authMiddleware.protect);

router.post(
    '/upload/:lessonId',
    authMiddleware.restrictTo('admin'),
    upload.single('video'),
    videoController.uploadVideo
);

router.get('/stream/:lessonId', authMiddleware.checkEnrollment, videoController.getWatermarkedStream);

module.exports = router;
