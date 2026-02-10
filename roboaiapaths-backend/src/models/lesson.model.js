const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
    {
        section_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Section',
            required: [true, 'Lesson must belong to a section']
        },
        course_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Course',
            required: [true, 'Lesson must belong to a course']
        },
        title: {
            type: String,
            required: [true, 'Lesson must have a title']
        },
        description: {
            type: String
        },
        order: {
            type: Number,
            required: [true, 'Lesson must have an order']
        },
        video: {
            original_url: String,
            hls_playlist_url: String,
            duration_seconds: Number,
            qualities: [String], // ['360p', '480p', '720p']
            thumbnail_url: String
        },
        pdfs: [
            {
                title: String,
                original_url: String,
                file_size: Number
            }
        ],
        is_preview: {
            type: Boolean,
            default: false
        },
        is_active: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

lessonSchema.index({ section_id: 1, order: 1 });
lessonSchema.index({ course_id: 1 });

const Lesson = mongoose.model('Lesson', lessonSchema);
module.exports = Lesson;
