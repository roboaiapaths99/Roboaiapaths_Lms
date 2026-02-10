import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../utils/api';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const Analytics = () => {
    const [stats, setStats] = useState({
        users: 0,
        courses: 0,
        enrollments: 0
    });
    const [loading, setLoading] = useState(true);

    // Sample data - in real app, fetch from API
    const enrollmentTrend = [
        { month: 'Jan', enrollments: 20, revenue: 12000 },
        { month: 'Feb', enrollments: 35, revenue: 21000 },
        { month: 'Mar', enrollments: 28, revenue: 16800 },
        { month: 'Apr', enrollments: 45, revenue: 27000 },
        { month: 'May', enrollments: 55, revenue: 33000 },
        { month: 'Jun', enrollments: 72, revenue: 43200 },
    ];

    const courseDistribution = [
        { name: 'Robotics', value: 35 },
        { name: 'AI/ML', value: 28 },
        { name: 'Programming', value: 22 },
        { name: 'Electronics', value: 15 },
    ];

    const topCourses = [
        { name: 'Complete Robotics Bootcamp', enrollments: 156 },
        { name: 'AI Fundamentals', enrollments: 124 },
        { name: 'Python for Beginners', enrollments: 98 },
        { name: 'Arduino Projects', enrollments: 87 },
        { name: 'Machine Learning Basics', enrollments: 76 },
    ];

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const { data } = await api.get('/admin/stats');
            setStats(data.data.stats);
        } catch (error) {
            console.error('Failed to fetch stats');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="stat-card">
                    <p className="text-gray-500 text-sm">Total Revenue</p>
                    <h3 className="text-2xl font-bold text-green-600">₹1,52,000</h3>
                    <p className="text-green-500 text-sm mt-1">↑ 12% from last month</p>
                </div>
                <div className="stat-card">
                    <p className="text-gray-500 text-sm">Total Enrollments</p>
                    <h3 className="text-2xl font-bold">{stats.enrollments}</h3>
                    <p className="text-green-500 text-sm mt-1">↑ 8% from last month</p>
                </div>
                <div className="stat-card">
                    <p className="text-gray-500 text-sm">Active Users</p>
                    <h3 className="text-2xl font-bold">{stats.users}</h3>
                    <p className="text-green-500 text-sm mt-1">↑ 5% from last month</p>
                </div>
                <div className="stat-card">
                    <p className="text-gray-500 text-sm">Course Completion Rate</p>
                    <h3 className="text-2xl font-bold">68%</h3>
                    <p className="text-yellow-500 text-sm mt-1">↓ 2% from last month</p>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Enrollment & Revenue Trend */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold mb-4">Enrollment & Revenue Trend</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={enrollmentTrend}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis yAxisId="left" />
                            <YAxis yAxisId="right" orientation="right" />
                            <Tooltip />
                            <Legend />
                            <Line yAxisId="left" type="monotone" dataKey="enrollments" stroke="#6366F1" strokeWidth={2} name="Enrollments" />
                            <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} name="Revenue (₹)" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Category Distribution */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold mb-4">Enrollments by Category</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={courseDistribution}
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {courseDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Top Courses */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Top Performing Courses</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topCourses} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={200} />
                        <Tooltip />
                        <Bar dataKey="enrollments" fill="#6366F1" radius={[0, 4, 4, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default Analytics;
