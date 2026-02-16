const express = require('express');
const pdfController = require('../controllers/pdfController');
const { protect, checkEnrollment } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/:lessonId', protect, checkEnrollment, pdfController.streamPDF);
router.get('/viewer/:lessonId', protect, checkEnrollment, pdfController.getViewerPage);

module.exports = router;
