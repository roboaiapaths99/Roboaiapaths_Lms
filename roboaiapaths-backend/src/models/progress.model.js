const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true
        },
        course_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Course',
            required: true
        },
        lesson_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Lesson',
            required: true
        },
        watched_seconds: {
            type: Number,
            default: 0
        },
        total_duration: Number,
        is_completed: {
            type: Boolean,
            default: false
        },
        last_watched_at: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

progressSchema.index({ user_id: 1, lesson_id: 1 }, { unique: true });
progressSchema.index({ course_id: 1 });

const Progress = mongoose.model('Progress', progressSchema);
module.exports = Progress;
