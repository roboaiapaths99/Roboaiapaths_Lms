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
            <section className="bg-dark text-white rounded-3xl p-10 md:p-20 mb-12 relative overflow-hidden">
                <div className="relative z-10 max-w-2xl">
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
                        Master Robotics & AI <br />
                        <span className="text-primary">The Future is Here</span>
                    </h1>
                    <p className="text-gray-300 text-lg mb-8">
                        Learn from industry experts and build real-world projects.
                        Join thousands of students in the RoboAIPaths community.
                    </p>
                    <div className="flex space-x-4">
                        <Link to="/courses">
                            <Button size="lg">Explore Courses</Button>
                        </Link>
                        <Link to="/login">
                            <Button variant="outline" className="border-white text-white hover:bg-white hover:text-dark">
                                Start Learning
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Abstract shapes or image */}
                <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 bg-gradient-to-l from-primary to-transparent" />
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

            {/* Categories / Stats */}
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
