const mongoose = require('mongoose');
const slugify = require('slugify');

const courseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'A course must have a title'],
            unique: true,
            trim: true,
            maxlength: [100, 'A course title must have less or equal then 100 characters']
        },
        slug: {
            type: String,
            unique: true
        },
        short_description: {
            type: String,
            required: [true, 'A course must have a description'],
            maxlength: [160, 'Short description must be less than 160 characters']
        },
        description: {
            type: String,
            required: [true, 'A course must have a full description']
        },
        category: {
            type: String,
            required: [true, 'A course must belong to a category'],
            enum: {
                values: ['Robotics', 'AI', 'Coding', 'Web Development', 'Other'],
                message: 'Category is either: Robotics, AI, Coding, Web Development, Other'
            }
        },
        level: {
            type: String,
            required: [true, 'A course must have a difficulty level'],
            enum: {
                values: ['Beginner', 'Intermediate', 'Advanced'],
                message: 'Difficulty is either: Beginner, Intermediate, Advanced'
            }
        },
        price: {
            type: Number,
            required: [true, 'A course must have a price']
        },
        discount_percent: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        },
        final_price: {
            type: Number
        },
        is_free: {
            type: Boolean,
            default: false
        },
        thumbnail_url: {
            type: String,
            required: [true, 'A course must have a thumbnail image']
        },
        banner_url: {
            type: String
        },
        instructor: {
            name: String,
            bio: String,
            photo_url: String
        },
        what_you_learn: [String],
        prerequisites: [String],
        duration_hours: Number,
        is_published: {
            type: Boolean,
            default: false
        },
        is_featured: {
            type: Boolean,
            default: false
        },
        published_at: Date,
        enrollment_count: {
            type: Number,
            default: 0
        },
        average_rating: {
            type: Number,
            default: 4.5,
            min: 1,
            max: 5,
            set: (val) => Math.round(val * 10) / 10
        },
        created_by: {
            type: mongoose.Schema.ObjectId,
            ref: 'User'
        }
    },
    {
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

// Indexes
courseSchema.index({ price: 1, average_rating: -1 });
courseSchema.index({ slug: 1 });
courseSchema.index({ category: 1 });

// Document middleware: runs before .save() and .create()
courseSchema.pre('save', function (next) {
    this.slug = slugify(this.title, { lower: true });

    // Calculate final price
    if (this.is_free) {
        this.final_price = 0;
        this.price = 0;
    } else {
        this.final_price = Math.round(this.price * (1 - this.discount_percent / 100));
    }

    next();
});

const Course = mongoose.model('Course', courseSchema);
module.exports = Course;
