const fs = require('fs');
const path = require('path');
const ffmpeg = require('fluent-ffmpeg');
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
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        return next(new AppError('Lesson not found', 404));
    }

    const outputDir = path.join('uploads', `hls-${Date.now()}`);
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    try {
        const { playlistPath, directory, baseName } = await ffmpegUtils.processVideo(req.file.path, outputDir);

        const files = fs.readdirSync(directory);
        const uploadPromises = files.map(file => {
            const filePath = path.join(directory, file);
            const key = `courses/${lesson.course_id}/${lesson._id}/${file}`;
            return s3Utils.uploadFile(filePath, key);
        });

        await Promise.all(uploadPromises);

        const hlsUrl = `${process.env.R2_PUBLIC_URL}/courses/${lesson.course_id}/${lesson._id}/${baseName}.m3u8`;

        lesson.video = {
            ...lesson.video,
            hls_playlist_url: hlsUrl,
            duration_seconds: 0
        };
        await lesson.save();

        fs.unlinkSync(req.file.path);
        files.forEach(file => fs.unlinkSync(path.join(directory, file)));
        fs.rmdirSync(directory);

        res.status(200).json({
            status: 'success',
            data: {
                lesson
            }
        });

    } catch (err) {
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        return next(new AppError('Video processing failed: ' + err.message, 500));
    }
});

exports.getWatermarkedStream = catchAsync(async (req, res, next) => {
    const { lessonId } = req.params;
    const lesson = await Lesson.findById(lessonId);

    if (!lesson || !lesson.video_url) {
        return next(new AppError('Video not found', 404));
    }

    const videoPath = path.isAbsolute(lesson.video_url) ? lesson.video_url : path.join(__dirname, '..', '..', lesson.video_url);

    if (!fs.existsSync(videoPath)) {
        return next(new AppError('Source video file missing', 404));
    }

    const userIdentifier = req.user.user_type === 'school'
        ? `School ID: ${req.user.name}`
        : `User: ${req.user.phone}`;

    const addVideoWatermark = async (input, userId) => {
        const outPath = path.join('uploads', `wm_${Date.now()}_${path.basename(input)}`);
        return new Promise((resolve, reject) => {
            ffmpeg(input)
                .videoFilters([
                    { filter: 'drawtext', options: { text: 'roboaipaths', fontsize: 28, fontcolor: 'white@0.4', x: '(w-text_w)/2', y: 'h-th-20', shadowcolor: 'black@0.6', shadowx: 2, shadowy: 2 } },
                    { filter: 'drawtext', options: { text: userId, fontsize: 16, fontcolor: 'white@0.3', x: 'w-text_w-20', y: '20', shadowcolor: 'black@0.6', shadowx: 1, shadowy: 1 } }
                ])
                .on('end', () => resolve(outPath))
                .on('error', reject)
                .save(outPath);
        });
    };

    const watermarkedPath = await addVideoWatermark(videoPath, userIdentifier);

    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', 'inline');

    const stream = fs.createReadStream(watermarkedPath);
    stream.pipe(res);

    stream.on('close', () => {
        if (fs.existsSync(watermarkedPath)) fs.unlinkSync(watermarkedPath);
    });
});
