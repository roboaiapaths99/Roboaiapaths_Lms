import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import CourseCard from '../components/course/CourseCard';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';

const Home = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeaturedCourses = async () => {
            try {
                // Fetch featured or latest courses
                const { data } = await api.get('/courses?limit=4&sort=-enrollment_count');
                if (data.status === 'success') {
                    setCourses(data.data.courses);
                }
            } catch (error) {
                console.error('Failed to fetch courses', error);
            } finally {
                setLoading(false);
            }
        };

        fetchFeaturedCourses();
    }, []);

    return (
        <div>
            {/* Hero Section */}
            <section className="bg-dark text-white rounded-3xl p-8 md:p-20 mb-12 relative overflow-hidden shadow-2xl">
                <div className="relative z-10 max-w-3xl">
                    <div className="inline-block bg-primary/20 text-primary-light px-4 py-1 rounded-full text-sm font-bold mb-6 border border-primary/30">
                        🚀 India's First Dual-Mode LMS
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
                        Powering the Next Gen of <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">Robotics & AI Experts</span>
                    </h1>
                    <p className="text-gray-300 text-lg mb-8 leading-relaxed max-w-xl">
                        Whether you are an individual learner or a partner school,
                        RoboAIPaths provides a world-class curriculum with hands-on kits.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link to="/courses">
                            <Button size="lg" className="w-full sm:w-auto shadow-lg shadow-primary/25">
                                Explore Courses
                            </Button>
                        </Link>
                        <Link to="/login">
                            <Button variant="outline" className="w-full sm:w-auto border-white text-white hover:bg-white hover:text-dark">
                                School / Partner Login
                            </Button>
                        </Link>
                    </div>

                    <div className="mt-8 flex items-center gap-4 text-sm text-gray-400">
                        <span>Have a Kit Code?</span>
                        <Link to="/courses" className="text-white underline hover:text-primary transition-colors">
                            Redeem it here →
                        </Link>
                    </div>
                </div>

                {/* Abstract shapes or image */}
                <div className="absolute top-0 right-0 w-full md:w-1/2 h-full opacity-10 bg-[url('https://img.freepik.com/free-vector/gradient-technological-background-with-mobile-phone_23-2147922485.jpg')] bg-cover bg-center" />
                <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-r from-dark to-transparent" />
            </section>

            {/* How It Works Section */}
            <section className="mb-20">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-900">How You Learn</h2>
                    <p className="text-gray-600 mt-2">Tailored paths for everyone</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Individual Path */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-2xl mb-6">👨‍🎓</div>
                        <h3 className="text-xl font-bold mb-3">Individual Learners</h3>
                        <ul className="space-y-3 text-gray-600">
                            <li className="flex gap-2">✅ Browse our marketplace of premium courses</li>
                            <li className="flex gap-2">✅ Purchase securely via PayU / UPI</li>
                            <li className="flex gap-2">✅ Get lifetime access to videos & PDFs</li>
                        </ul>
                        <Link to="/register" className="block mt-6 text-blue-600 font-bold hover:underline">Start Learning Today</Link>
                    </div>

                    {/* School Path */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center text-2xl mb-6">🏫</div>
                        <h3 className="text-xl font-bold mb-3">Partner Schools</h3>
                        <ul className="space-y-3 text-gray-600">
                            <li className="flex gap-2">✅ Receive robo-kits with unique Activation Codes</li>
                            <li className="flex gap-2">✅ Students redeem codes for 100% Free access</li>
                            <li className="flex gap-2">✅ Monitor progress via School Dashboard</li>
                        </ul>
                        <Link to="/login" className="block mt-6 text-purple-600 font-bold hover:underline">Access School Portal</Link>
                    </div>
                </div>
            </section>

            {/* Featured Courses */}
            <section className="mb-16">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900">Featured Courses</h2>
                        <p className="text-gray-600 mt-2">Pick from our best-selling courses</p>
                    </div>
                    <Link to="/courses" className="text-primary font-semibold hover:underline hidden md:block">
                        View All Courses
                    </Link>
                </div>

                {loading ? (
                    <Loader />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {courses.length > 0 ? (
                            courses.map(course => (
                                <CourseCard key={course._id} course={course} />
                            ))
                        ) : (
                            <p className="col-span-4 text-center text-gray-500 py-10">
                                No courses found. Check back later!
                            </p>
                        )}
                    </div>
                )}

                <div className="mt-8 text-center md:hidden">
                    <Link to="/courses" className="text-primary font-semibold hover:underline">
                        View All Courses
                    </Link>
                </div>
            </section>

            {/* Stats */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                <div className="bg-blue-50 p-8 rounded-2xl text-center">
                    <h3 className="text-4xl font-bold text-primary mb-2">10k+</h3>
                    <p className="text-gray-600">Students Enrolled</p>
                </div>
                <div className="bg-green-50 p-8 rounded-2xl text-center">
                    <h3 className="text-4xl font-bold text-secondary mb-2">50+</h3>
                    <p className="text-gray-600">Expert Courses</p>
                </div>
                <div className="bg-purple-50 p-8 rounded-2xl text-center">
                    <h3 className="text-4xl font-bold text-purple-600 mb-2">4.8</h3>
                    <p className="text-gray-600">Average Rating</p>
                </div>
            </section>
        </div>
    );
};

export default Home;
