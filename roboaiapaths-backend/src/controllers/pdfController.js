const fs = require('fs');
const path = require('path');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const Lesson = require('../models/lesson.model');

exports.streamPDF = catchAsync(async (req, res, next) => {
    const { lessonId } = req.params;
    const lesson = await Lesson.findById(lessonId);

    if (!lesson || !lesson.pdf_url) {
        return next(new AppError('PDF not found', 404));
    }

    // Access check would happen in middleware

    const pdfPath = path.isAbsolute(lesson.pdf_url) ? lesson.pdf_url : path.join(__dirname, '..', '..', lesson.pdf_url);

    if (!fs.existsSync(pdfPath)) {
        return next(new AppError('Source PDF file missing', 404));
    }

    // For PDF protection, we'll serve it as a stream and let the frontend viewer handle the rest
    // In Phase 5, we can add actual server-side watermarking using pdf-lib if needed.

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

    const stream = fs.createReadStream(pdfPath);
    stream.pipe(res);
});

exports.getViewerPage = (req, res) => {
    // This would serve the HTML for the custom PDF viewer
    // We'll implement the actual HTML in the frontend components
    res.status(200).json({
        status: 'success',
        message: 'Use the frontend custom viewer with /api/videos/pdf/:lessonId'
    });
};
