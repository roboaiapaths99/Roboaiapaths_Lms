const mongoose = require('mongoose');

const downloadLogSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true
        },
        lesson_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Lesson',
            required: true
        },
        course_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Course',
            required: true
        },
        pdf_title: String,
        ip_address: String,
        user_agent: String,
        downloaded_at: {
            type: Date,
            default: Date.now
        }
    }
);

downloadLogSchema.index({ user_id: 1, lesson_id: 1, downloaded_at: -1 });

const DownloadLog = mongoose.model('DownloadLog', downloadLogSchema);
module.exports = DownloadLog;
