import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { FaPlay, FaBook, FaTrophy } from 'react-icons/fa';

const Dashboard = () => {
    const { user } = useAuth();
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEnrollments();
    }, []);

    const fetchEnrollments = async () => {
        try {
            const { data } = await api.get('/enrollments/my');
            setEnrollments(data.data.enrollments || []);
        } catch (err) {
            console.error('Failed to fetch enrollments', err);
        } finally {
            setLoading(false);
        }
    };

    const inProgress = enrollments.filter(e => e.progress_percent < 100);
    const completed = enrollments.filter(e => e.progress_percent === 100);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto py-8">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-primary to-purple-600 rounded-2xl p-8 text-white mb-8">
                <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name || 'Student'}! 👋</h1>
                <p className="text-white/80">Continue your learning journey</p>
                <div className="flex gap-6 mt-6">
                    <div className="bg-white/20 rounded-xl px-6 py-3 backdrop-blur-sm">
                        <p className="text-3xl font-bold">{enrollments.length}</p>
                        <p className="text-sm text-white/80">Enrolled Courses</p>
                    </div>
                    <div className="bg-white/20 rounded-xl px-6 py-3 backdrop-blur-sm">
                        <p className="text-3xl font-bold">{inProgress.length}</p>
                        <p className="text-sm text-white/80">In Progress</p>
                    </div>
                    <div className="bg-white/20 rounded-xl px-6 py-3 backdrop-blur-sm">
                        <p className="text-3xl font-bold">{completed.length}</p>
                        <p className="text-sm text-white/80">Completed</p>
                    </div>
                </div>
            </div>

            {enrollments.length === 0 ? (
                <div className="text-center py-16">
                    <FaBook className="text-gray-300 text-6xl mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-700 mb-2">No courses yet</h2>
                    <p className="text-gray-500 mb-6">Start your learning journey by enrolling in a course</p>
                    <Link
                        to="/courses"
                        className="bg-primary text-white px-8 py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors"
                    >
                        Browse Courses
                    </Link>
                </div>
            ) : (
                <>
                    {/* In Progress */}
                    {inProgress.length > 0 && (
                        <div className="mb-8">
                            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <FaPlay className="text-primary" /> Continue Learning
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {inProgress.map(enrollment => (
                                    <EnrollmentCard key={enrollment._id} enrollment={enrollment} />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Completed */}
                    {completed.length > 0 && (
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <FaTrophy className="text-yellow-500" /> Completed Courses
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {completed.map(enrollment => (
                                    <EnrollmentCard key={enrollment._id} enrollment={enrollment} completed />
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

const EnrollmentCard = ({ enrollment, completed = false }) => {
    const course = enrollment.course_id;
    if (!course) return null;

    return (
        <Link
            to={`/dashboard/courses/${course.slug}`}
            className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all overflow-hidden group"
        >
            <div className="relative">
                <img
                    src={course.thumbnail_url || 'https://placehold.co/600x400/6366f1/white?text=Course'}
                    alt={course.title}
                    className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {completed && (
                    <div className="absolute top-3 right-3 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                        ✅ Completed
                    </div>
                )}
            </div>
            <div className="p-5">
                <h3 className="font-bold text-gray-900 mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {course.title}
                </h3>
                <div className="flex items-center gap-3 text-sm text-gray-500 mb-3">
                    <span className="bg-gray-100 px-2 py-0.5 rounded text-xs">{course.category}</span>
                    <span>{course.level}</span>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-500">Progress</span>
                        <span className={`font-bold ${completed ? 'text-green-600' : 'text-primary'}`}>
                            {enrollment.progress_percent}%
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                            className={`h-2.5 rounded-full transition-all duration-500 ${completed ? 'bg-green-500' : 'bg-primary'
                                }`}
                            style={{ width: `${enrollment.progress_percent}%` }}
                        />
                    </div>
                </div>

                <button className="mt-4 w-full bg-primary/10 text-primary font-medium py-2 rounded-lg hover:bg-primary hover:text-white transition-all text-sm">
                    {completed ? '📖 Review Course' : '▶ Continue Learning'}
                </button>
            </div>
        </Link>
    );
};

export default Dashboard;
