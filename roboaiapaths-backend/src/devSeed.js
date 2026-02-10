const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
dotenv.config();

const Course = require('./models/course.model');
const Section = require('./models/section.model');
const Lesson = require('./models/lesson.model');
const User = require('./models/user.model');
const Enrollment = require('./models/enrollment.model');
const Progress = require('./models/progress.model');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('DB Connected for seeding...');

        // Clear existing
        await Progress.deleteMany({});
        await Enrollment.deleteMany({});
        await Lesson.deleteMany({});
        await Section.deleteMany({});
        await Course.deleteMany({});
        await User.deleteMany({});
        console.log('Cleared existing data');

        // ===== 1. Users =====
        // Password will be hashed by the User model pre-save hook
        const adminUser = await User.create({
            name: 'Admin User',
            email: 'admin@roboaiapaths.com',
            phone: '9999999999',
            password: 'password123',
            role: 'admin',
            is_verified: true
        });

        const studentUser = await User.create({
            name: 'Rohan Student',
            email: 'student@roboaiapaths.com',
            phone: '8888888888',
            password: 'password123',
            role: 'student',
            is_verified: true
        });

        console.log('Created Users:');
        console.log('  Admin: admin@roboaiapaths.com / password123');
        console.log('  Student: student@roboaiapaths.com / password123');

        // ===== 2. Course 1: Robotics =====
        const course1 = await Course.create({
            title: 'Introduction to Robotics',
            short_description: 'Learn the fundamentals of robotics from scratch. Build your first robot!',
            description: 'This comprehensive course covers everything you need to know to get started with robotics. From basic electronics to programming microcontrollers, you\'ll gain hands-on experience building real robots.\n\nBy the end of this course, you\'ll have built a fully functional autonomous robot that can navigate obstacles.',
            category: 'Robotics',
            level: 'Beginner',
            price: 999,
            discount_percent: 20,
            is_free: false,
            thumbnail_url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&h=400&fit=crop',
            instructor: { name: 'Dr. Raj Patel', bio: 'PhD in Robotics from IIT Delhi. 10+ years teaching experience.' },
            what_you_learn: [
                'Build a complete robot from scratch',
                'Program Arduino and Raspberry Pi',
                'Understand sensors and actuators',
                'Design robot chassis and mechanics',
                'Implement line following and obstacle avoidance'
            ],
            prerequisites: ['Basic physics', 'Willingness to learn'],
            duration_hours: 24,
            is_published: true,
            enrollment_count: 156
        });

        const s1_1 = await Section.create({ course_id: course1._id, title: 'Getting Started with Robotics', order: 1 });
        const s1_2 = await Section.create({ course_id: course1._id, title: 'Electronics Fundamentals', order: 2 });
        const s1_3 = await Section.create({ course_id: course1._id, title: 'Programming Your Robot', order: 3 });

        const l1_1 = await Lesson.create({
            section_id: s1_1._id, course_id: course1._id, title: 'What is Robotics?', order: 1, is_preview: true,
            video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 600 },
            pdfs: [{ title: 'Introduction to Robotics PDF', original_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }]
        });
        const l1_2 = await Lesson.create({
            section_id: s1_1._id, course_id: course1._id, title: 'Types of Robots', order: 2,
            video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 480 }
        });
        await Lesson.create({
            section_id: s1_1._id, course_id: course1._id, title: 'Setting Up Your Workspace', order: 3,
            video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 720 }
        });
        await Lesson.create({
            section_id: s1_2._id, course_id: course1._id, title: 'Understanding Circuits', order: 1,
            video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 900 },
            pdfs: [{ title: 'Circuit Diagrams Reference', original_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }]
        });
        await Lesson.create({
            section_id: s1_2._id, course_id: course1._id, title: 'Sensors and Actuators', order: 2,
            video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 840 }
        });
        await Lesson.create({
            section_id: s1_3._id, course_id: course1._id, title: 'Arduino Basics', order: 1,
            video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 1200 },
            pdfs: [{ title: 'Arduino Cheat Sheet', original_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }]
        });
        await Lesson.create({
            section_id: s1_3._id, course_id: course1._id, title: 'Writing Your First Program', order: 2,
            video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 960 }
        });

        // ===== Course 2: AI/ML =====
        const course2 = await Course.create({
            title: 'AI & Machine Learning Fundamentals',
            short_description: 'Master the basics of Artificial Intelligence and Machine Learning with Python.',
            description: 'Dive into the world of AI and ML! This course takes you from zero to hero, covering supervised learning, neural networks, and real-world applications.',
            category: 'AI',
            level: 'Intermediate',
            price: 1499,
            discount_percent: 10,
            is_free: false,
            thumbnail_url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop',
            instructor: { name: 'Priya Sharma', bio: 'AI Engineer at Google. Former researcher at Microsoft Research.' },
            what_you_learn: [
                'Python for Data Science',
                'Supervised & Unsupervised Learning',
                'Neural Networks & Deep Learning',
                'Build real ML projects',
                'Deploy AI models to production'
            ],
            prerequisites: ['Basic Python', 'High school math'],
            duration_hours: 32,
            is_published: true,
            enrollment_count: 243
        });

        const s2_1 = await Section.create({ course_id: course2._id, title: 'Python for AI', order: 1 });
        const s2_2 = await Section.create({ course_id: course2._id, title: 'Machine Learning Basics', order: 2 });

        await Lesson.create([
            {
                section_id: s2_1._id, course_id: course2._id, title: 'Python Refresher', order: 1, is_preview: true,
                video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 1800 }
            },
            {
                section_id: s2_1._id, course_id: course2._id, title: 'NumPy and Pandas', order: 2,
                video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 1500 },
                pdfs: [{ title: 'NumPy Cheatsheet', original_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }]
            },
            {
                section_id: s2_2._id, course_id: course2._id, title: 'What is Machine Learning?', order: 1,
                video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 1200 }
            },
            {
                section_id: s2_2._id, course_id: course2._id, title: 'Linear Regression', order: 2,
                video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 1400 },
                pdfs: [{ title: 'Regression Notes', original_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }]
            }
        ]);

        // ===== Course 3: Web Dev (Free) - Enrolled =====
        const course3 = await Course.create({
            title: 'Web Development Bootcamp',
            short_description: 'Build modern websites with HTML, CSS, and JavaScript. Free starter course!',
            description: 'A free crash course to get you started with web development. Learn HTML5, CSS3, and modern JavaScript to build beautiful, responsive websites.',
            category: 'Web Development',
            level: 'Beginner',
            price: 0,
            is_free: true,
            thumbnail_url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=400&fit=crop',
            instructor: { name: 'Arjun Mehta', bio: 'Full-stack developer. Built 50+ websites for startups.' },
            what_you_learn: [
                'HTML5 semantic elements',
                'CSS3 Flexbox & Grid',
                'JavaScript ES6+',
                'Responsive design',
                'Build a portfolio website'
            ],
            duration_hours: 8,
            is_published: true,
            enrollment_count: 512
        });

        const s3_1 = await Section.create({ course_id: course3._id, title: 'HTML Basics', order: 1 });
        const l3_1 = await Lesson.create({
            section_id: s3_1._id, course_id: course3._id, title: 'Your First HTML Page', order: 1, is_preview: true,
            video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 600 }
        });
        const l3_2 = await Lesson.create({
            section_id: s3_1._id, course_id: course3._id, title: 'CSS Styling', order: 2,
            video: { original_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', duration_seconds: 900 }
        });

        // ===== 3. Enrollments for Student User =====
        // Enroll in Robotics (Course 1) - In Progress
        await Enrollment.create({
            user_id: studentUser._id,
            course_id: course1._id,
            is_active: true,
            progress_percent: 15
        });

        // Enroll in Web Dev (Course 3) - Completed
        await Enrollment.create({
            user_id: studentUser._id,
            course_id: course3._id,
            is_active: true,
            progress_percent: 100,
            completed_at: new Date()
        });

        // ===== 4. Progress =====
        // Robotics Progress
        await Progress.create({
            user_id: studentUser._id,
            course_id: course1._id,
            lesson_id: l1_1._id,
            is_completed: true,
            watched_seconds: 600,
            total_duration: 600
        });
        await Progress.create({
            user_id: studentUser._id,
            course_id: course1._id,
            lesson_id: l1_2._id,
            is_completed: false,
            watched_seconds: 200,
            total_duration: 480
        });

        // Web Dev Progress
        await Progress.create({
            user_id: studentUser._id,
            course_id: course3._id,
            lesson_id: l3_1._id,
            is_completed: true,
            watched_seconds: 600,
            total_duration: 600
        });
        await Progress.create({
            user_id: studentUser._id,
            course_id: course3._id,
            lesson_id: l3_2._id,
            is_completed: true,
            watched_seconds: 900,
            total_duration: 900
        });

        console.log('\n✅ Seeding complete!');
        console.log('  📚 3 courses created');
        console.log('  📂 6 sections created');
        console.log('  📝 13 lessons created');
        console.log('  👤 2 users created (Admin, Student)');
        console.log('  🎓 2 enrollments created for Student User');
        console.log('  📊 4 progress records created');

        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
};

seedData();
