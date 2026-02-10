const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema(
    {
        course_id: {
            type: mongoose.Schema.ObjectId,
            ref: 'Course',
            required: [true, 'Section must belong to a course']
        },
        title: {
            type: String,
            required: [true, 'Section must have a title']
        },
        order: {
            type: Number,
            required: [true, 'Section must have an order']
        }
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

sectionSchema.index({ course_id: 1, order: 1 });

const Section = mongoose.model('Section', sectionSchema);
module.exports = Section;
