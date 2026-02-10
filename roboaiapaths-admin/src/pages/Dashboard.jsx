import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaBook, FaUsers, FaShoppingCart, FaRupeeSign, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import api from '../utils/api';

const Dashboard = () => {
    const [stats, setStats] = useState({
        users: 0,
        courses: 0,
        enrollments: 0,
        revenue: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);

    const [enrollmentData, setEnrollmentData] = useState([]);
    const [revenueData, setRevenueData] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const { data } = await api.get('/admin/stats');
            setStats({
                users: data.data.stats.users,
                courses: data.data.stats.courses,
                enrollments: data.data.stats.enrollments,
                revenue: `₹${data.data.stats.revenue.toLocaleString()}`
            });

            // Format Trends for Charts
            const eTrends = data.data.trends.enrollments.map(t => ({ name: t.month, enrollments: t.count }));
            const rTrends = data.data.trends.revenue.map(t => ({ name: t.month, revenue: t.revenue }));

            setEnrollmentData(eTrends);
            setRevenueData(rTrends);

            setRecentActivity([
                ...(data.data.recentUsers || []).map(u => ({
                    type: 'user',
                    message: `New user registered: ${u.name}`,
                    time: new Date(u.created_at).toLocaleString()
                })),
                ...(data.data.recentEnrollments || []).map(e => ({
                    type: 'enrollment',
                    message: `${e.user_id?.name || 'User'} enrolled in ${e.course_id?.title || 'a course'} (${e.course_id?.final_price ? '₹' + e.course_id.final_price : 'Free'})`,
                    time: new Date(e.enrolled_at).toLocaleString()
                }))
            ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 10));
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { label: 'Total Users', value: stats.users, icon: FaUsers, color: 'bg-blue-500', link: '/users' },
        { label: 'Total Courses', value: stats.courses, icon: FaBook, color: 'bg-green-500', link: '/courses' },
        { label: 'Enrollments', value: stats.enrollments, icon: FaShoppingCart, color: 'bg-purple-500', link: '/enrollments' },
        { label: 'Revenue', value: stats.revenue, icon: FaRupeeSign, color: 'bg-yellow-500', link: '/analytics' },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-500">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, index) => (
                    <Link key={index} to={card.link} className="stat-card hover:shadow-lg transition-shadow cursor-pointer">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">{card.label}</p>
                                <h3 className="text-2xl font-bold mt-1">{card.value}</h3>
                            </div>
                            <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center`}>
                                <card.icon className="text-white text-xl" />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Enrollments Chart */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold mb-4">Enrollments Trend</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={enrollmentData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Line type="monotone" dataKey="enrollments" stroke="#6366F1" strokeWidth={2} dot={{ fill: '#6366F1' }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Revenue Chart */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold mb-4">Revenue Trend</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={revenueData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip formatter={(value) => [`₹${value}`, 'Revenue']} />
                            <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Recent Activity</h3>
                    <Link to="/enrollments" className="text-primary text-sm hover:underline">View All</Link>
                </div>
                <div className="space-y-4">
                    {recentActivity.length > 0 ? recentActivity.map((activity, index) => (
                        <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${activity.type === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                                {activity.type === 'user' ? <FaUsers /> : <FaShoppingCart />}
                            </div>
                            <div className="flex-1">
                                <p className="text-gray-900">{activity.message}</p>
                                <p className="text-gray-500 text-sm">{activity.time}</p>
                            </div>
                        </div>
                    )) : (
                        <p className="text-gray-500 text-center py-4">No recent activity</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
