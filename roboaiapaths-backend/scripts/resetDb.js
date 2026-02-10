const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { join } = require('path');

dotenv.config({ path: join(__dirname, '../.env') });

const Course = require('../src/models/course.model');
const Section = require('../src/models/section.model');
const Lesson = require('../src/models/lesson.model');
const User = require('../src/models/user.model');
const Enrollment = require('../src/models/enrollment.model');
const Progress = require('../src/models/progress.model');
const Payment = require('../src/models/payment.model');

const resetDb = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is not defined in .env');
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('🔌 DB Connected...');
        console.log('⚠️  WARNING: This will delete ALL data in the database!');
        console.log('⏳ Clearing collections...');

        await Progress.deleteMany({});
        await Enrollment.deleteMany({});
        await Payment.deleteMany({});
        await Lesson.deleteMany({});
        await Section.deleteMany({});
        await Course.deleteMany({});
        await User.deleteMany({});

        console.log('✅ Database successfully cleared!');
        console.log('   Users: 0');
        console.log('   Courses: 0');
        console.log('   Enrollments: 0');

        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error('❌ Error resetting DB:', err);
        process.exit(1);
    }
};

resetDb();
