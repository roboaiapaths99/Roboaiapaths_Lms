const fs = require('fs');
const path = require('path');
const ffmpegUtils = require('../utils/ffmpeg');
const s3Utils = require('../utils/s3');
const Lesson = require('../models/lesson.model');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

exports.uploadVideo = catchAsync(async (req, res, next) => {
    if (!req.file) {
        return next(new AppError('No video file uploaded', 400));
    }

    const { lessonId } = req.params;
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
        // Clean up uploaded file
        fs.unlinkSync(req.file.path);
        return next(new AppError('Lesson not found', 404));
    }

    // 1. Process Video (HLS)
    // Create a processing directory
    const outputDir = path.join('uploads', `hls-${Date.now()}`);
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    try {
        // Transcode
        // For simplicity in this demo environment, we are using the simple version. 
        // In production, this should be a background job (Queue).
        const { playlistPath, directory, baseName } = await ffmpegUtils.processVideo(req.file.path, outputDir);

        // 2. Upload to R2/S3
        // We need to upload the .m3u8 and all .ts files
        const files = fs.readdirSync(directory);
        const uploadPromises = files.map(file => {
            const filePath = path.join(directory, file);
            const key = `courses/${lesson.course_id}/${lesson._id}/${file}`;
            return s3Utils.uploadFile(filePath, key);
        });

        await Promise.all(uploadPromises);

        // 3. Update Lesson
        const hlsUrl = `${process.env.R2_PUBLIC_URL}/courses/${lesson.course_id}/${lesson._id}/${baseName}.m3u8`;

        lesson.video = {
            ...lesson.video,
            hls_playlist_url: hlsUrl,
            duration_seconds: 0 // We should get this from ffmpeg metadata
        };
        await lesson.save();

        // 4. Cleanup
        // Delete local files
        fs.unlinkSync(req.file.path); // Original upload
        files.forEach(file => fs.unlinkSync(path.join(directory, file))); // HLS files
        fs.rmdirSync(directory); // HLS dir

        res.status(200).json({
            status: 'success',
            data: {
                lesson
            }
        });

    } catch (err) {
        // Cleanup on error
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        // Remove output dir logic here...
        return next(new AppError('Video processing failed: ' + err.message, 500));
    }
});

exports.getSignedUrl = catchAsync(async (req, res, next) => {
    // This endpoint generates a signed URL for a specific key (segment or playlist)
    // In a real HLS implementation with signed URLs, you often sign the master playlist 
    // and rely on cookies or token query params for the segments.
    // For this simplified version, we might just return the public URL if R2 is public, 
    // OR generate a signed URL if it's private.

    // Assuming R2 bucket is private and we need signed URLs for every segment is high latency.
    // Better approach: Use Cloudflare Access or Signed Cookies.
    // For this POC, let's assume we are generating a signed URL for the playlist only, 
    // and the segments rely on same signature or are public with obscure paths.

    // Actually, usually HLS segments are public or protected by CDN tokens.
    // Let's just return success for now.

    res.status(501).json({
        status: 'fail',
        message: 'Not implemented yet'
    });
});
