import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { FaPlay, FaBook, FaTrophy } from 'react-icons/fa';

const Dashboard = () => {
    const { user } = useAuth();
    const [enrollments, setEnrollments] = useState([]);
    const [schoolCodes, setSchoolCodes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const enrollmentsRes = await api.get('/enrollments/my');
                setEnrollments(enrollmentsRes.data.data.enrollments || []);

                if (user.user_type === 'school') {
                    const codesRes = await api.get('/codes/my-school-codes');
                    setSchoolCodes(codesRes.data.data.codes || []);
                }
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user.user_type]);

    const inProgress = enrollments.filter(e => e.progress_percent < 100);
    const completed = enrollments.filter(e => e.progress_percent === 100);

    const copyCode = (code) => {
        navigator.clipboard.writeText(code);
        // Toast would be nice here but not imported
    };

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
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">
                            {user.user_type === 'school' ? `🏫 ${user.school_name || 'School Dashboard'}` : `Welcome back, ${user?.name || 'Student'}! 👋`}
                        </h1>
                        <p className="text-white/80">
                            {user.user_type === 'school'
                                ? `Managing courses for ${user.contact_person || 'School Administrator'}`
                                : 'Continue your learning journey'}
                        </p>
                    </div>
                    {user.user_type === 'school' && (
                        <div className="bg-white/10 px-4 py-2 rounded-lg border border-white/20">
                            <span className="text-xs uppercase font-bold tracking-wider">Institution Account</span>
                        </div>
                    )}
                </div>

                <div className="flex gap-6 mt-6">
                    <div className="bg-white/20 rounded-xl px-6 py-3 backdrop-blur-sm">
                        <p className="text-3xl font-bold">{enrollments.length}</p>
                        <p className="text-sm text-white/80">Active Courses</p>
                    </div>
                    {user.user_type === 'school' ? (
                        <div className="bg-white/20 rounded-xl px-6 py-3 backdrop-blur-sm">
                            <p className="text-3xl font-bold">{schoolCodes.length}</p>
                            <p className="text-sm text-white/80">Assigned Codes</p>
                        </div>
                    ) : (
                        <>
                            <div className="bg-white/20 rounded-xl px-6 py-3 backdrop-blur-sm">
                                <p className="text-3xl font-bold">{inProgress.length}</p>
                                <p className="text-sm text-white/80">In Progress</p>
                            </div>
                            <div className="bg-white/20 rounded-xl px-6 py-3 backdrop-blur-sm">
                                <p className="text-3xl font-bold">{completed.length}</p>
                                <p className="text-sm text-white/80">Completed</p>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* School Codes Section */}
            {user.user_type === 'school' && schoolCodes.length > 0 && (
                <div className="mb-12">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <FaBook className="text-purple-600" /> My Activation Codes
                    </h2>
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usage</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {schoolCodes.map(code => (
                                        <tr key={code._id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono text-purple-700">{code.code}</code>
                                                    <button onClick={() => copyCode(code.code)} className="text-gray-400 hover:text-primary" title="Copy">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    {code.assigned_course_id?.thumbnail_url && (
                                                        <img className="h-8 w-12 rounded object-cover mr-3" src={code.assigned_course_id.thumbnail_url} alt="" />
                                                    )}
                                                    <div className="text-sm font-medium text-gray-900">{code.assigned_course_id?.title || 'Unknown Course'}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap max-w-xs truncate">
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800 capitalize">
                                                    {code.kit_type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {code.current_uses} / {code.max_uses}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(code.created_at).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {enrollments.length === 0 && schoolCodes.length === 0 ? (
                <div className="text-center py-16">
                    <FaBook className="text-gray-300 text-6xl mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-700 mb-2">No active items</h2>
                    <p className="text-gray-500 mb-6">Start your journey by enrolling in a course or requesting codes.</p>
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
