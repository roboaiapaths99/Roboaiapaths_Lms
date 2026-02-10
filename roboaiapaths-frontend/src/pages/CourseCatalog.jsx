import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { FaSearch, FaStar, FaUsers, FaClock, FaFilter } from 'react-icons/fa';

const CourseCatalog = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [level, setLevel] = useState('');

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const { data } = await api.get('/courses');
            setCourses(data.data.courses);
        } catch (err) {
            console.error('Failed to fetch courses', err);
        } finally {
            setLoading(false);
        }
    };

    const filtered = courses.filter(c => {
        const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
            c.short_description?.toLowerCase().includes(search.toLowerCase());
        const matchCategory = !category || c.category === category;
        const matchLevel = !level || c.level === level;
        return matchSearch && matchCategory && matchLevel;
    });

    const categories = ['Robotics', 'AI', 'Coding', 'Web Development', 'Other'];
    const levels = ['Beginner', 'Intermediate', 'Advanced'];

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Explore Courses</h1>
            <p className="text-gray-600 mb-8">Learn robotics, AI, coding, and more from industry experts</p>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-8">
                <div className="relative flex-1 min-w-[250px]">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search courses..."
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />
                </div>
                <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                >
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <select
                    value={level}
                    onChange={e => setLevel(e.target.value)}
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                >
                    <option value="">All Levels</option>
                    {levels.map(l => <option key={l}>{l}</option>)}
                </select>
            </div>

            {/* Course Grid */}
            {filtered.length === 0 ? (
                <div className="text-center py-20">
                    <p className="text-xl text-gray-500">No courses found</p>
                    <p className="text-gray-400 mt-2">Try adjusting your filters</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filtered.map(course => (
                        <Link
                            key={course._id}
                            to={`/courses/${course.slug}`}
                            className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
                        >
                            <div className="relative overflow-hidden">
                                <img
                                    src={course.thumbnail_url || 'https://placehold.co/600x400/6366f1/white?text=Course'}
                                    alt={course.title}
                                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                <div className="absolute top-3 right-3">
                                    <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">
                                        {course.category}
                                    </span>
                                </div>
                                {course.is_free && (
                                    <div className="absolute top-3 left-3">
                                        <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                                            FREE
                                        </span>
                                    </div>
                                )}
                            </div>
                            <div className="p-5">
                                <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                                    {course.title}
                                </h3>
                                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{course.short_description}</p>

                                <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                                    <span className="flex items-center gap-1">
                                        <FaClock /> {course.duration_hours || 0}h
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <FaUsers /> {course.enrollment_count || 0}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <FaStar className="text-yellow-400" /> {course.average_rating || 4.5}
                                    </span>
                                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{course.level}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    {course.is_free ? (
                                        <span className="text-xl font-bold text-green-600">Free</span>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <span className="text-xl font-bold text-gray-900">₹{course.final_price || course.price}</span>
                                            {course.discount_percent > 0 && (
                                                <span className="text-sm text-gray-400 line-through">₹{course.price}</span>
                                            )}
                                        </div>
                                    )}
                                    <span className="text-primary font-medium text-sm">View Details →</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CourseCatalog;
