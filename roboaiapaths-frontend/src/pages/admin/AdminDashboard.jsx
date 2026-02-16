import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaBook, FaPlus } from 'react-icons/fa';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        courses: 0,
        users: 0,
        enrollments: 0
    });
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch admin stats from dedicated endpoint
                const [statsRes, coursesRes] = await Promise.all([
                    api.get('/admin/stats'),
                    api.get('/courses?limit=100')
                ]);

                setStats({
                    courses: statsRes.data.data.stats.courses,
                    users: statsRes.data.data.stats.users,
                    enrollments: statsRes.data.data.stats.enrollments,
                    revenue: statsRes.data.data.stats.revenue,
                    codes: statsRes.data.data.stats.codes
                });
                setCourses(coursesRes.data.data.courses);
            } catch (error) {
                console.error("Failed to fetch admin data", error);
                toast.error("Failed to fetch dashboard statistics");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <Loader />;

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                <div className="flex gap-4">
                    <Link to="/admin/codes">
                        <Button variant="outline"><FaBook className="mr-2" /> Manage Codes</Button>
                    </Link>
                    <Link to="/admin/courses/new">
                        <Button><FaPlus className="mr-2" /> Create Course</Button>
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-md border-b-4 border-blue-500">
                    <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">Revenue</p>
                    <h3 className="text-3xl font-bold text-gray-900">₹{stats.revenue?.toLocaleString() || 0}</h3>
                    <p className="text-xs text-green-600 mt-1">Total Lifetime</p>
                </div>
                <Link to="/admin/users" className="bg-white p-6 rounded-xl shadow-md border-b-4 border-green-500 hover:translate-y-[-2px] transition-all">
                    <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">Students</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stats.users}</h3>
                    <p className="text-xs text-gray-400 mt-1">Active Accounts</p>
                </Link>
                <div className="bg-white p-6 rounded-xl shadow-md border-b-4 border-purple-500">
                    <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">Enrollments</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stats.enrollments}</h3>
                    <p className="text-xs text-gray-400 mt-1">Total Course Access</p>
                </div>
                <Link to="/admin/codes" className="bg-white p-6 rounded-xl shadow-md border-b-4 border-orange-500 hover:translate-y-[-2px] transition-all">
                    <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">Kit Codes</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stats.codes?.total || 0}</h3>
                    <p className="text-xs text-orange-600 mt-1">{stats.codes?.redemptions || 0} Redeemed</p>
                </Link>
            </div>

            {/* Course Management List */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="p-6 border-b">
                    <h2 className="text-xl font-bold">Manage Courses</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-gray-500 text-xs font-medium uppercase">Title</th>
                                <th className="px-6 py-3 text-gray-500 text-xs font-medium uppercase">Price</th>
                                <th className="px-6 py-3 text-gray-500 text-xs font-medium uppercase">Enrolled</th>
                                <th className="px-6 py-3 text-gray-500 text-xs font-medium uppercase">Status</th>
                                <th className="px-6 py-3 text-gray-500 text-xs font-medium uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {courses.map(course => (
                                <tr key={course._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{course.title}</td>
                                    <td className="px-6 py-4">₹{course.final_price}</td>
                                    <td className="px-6 py-4">{course.enrollment_count}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs rounded-full ${course.is_published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {course.is_published ? 'Published' : 'Draft'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Link to={`/admin/courses/${course.slug}/edit`} className="text-blue-600 hover:text-blue-800 mr-4">
                                            Edit
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

