const multer = require('multer');
const path = require('path');
const AppError = require('./appError');

// Multer storage - use memory storage for direct streaming to S3/R2 or disk storage for temp processing
// For video processing with FFmpeg, it is often easier to save to disk first.
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Ensure uploads folder exists or use temp
        cb(null, 'uploads/'); // Make sure this folder exists!
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `file-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    }
});

const multerFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('video') || file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new AppError('Not a supported file! Please upload only videos or PDFs.', 400), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: multerFilter,
    limits: { fileSize: 2 * 1024 * 1024 * 1024 } // 2GB limit
});

module.exports = upload;
