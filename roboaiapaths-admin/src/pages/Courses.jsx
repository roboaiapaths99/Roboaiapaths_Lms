import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaEye, FaSearch } from 'react-icons/fa';
import api from '../utils/api';
import { toast } from 'react-toastify';

const Courses = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const { data } = await api.get('/courses?limit=100');
            setCourses(data.data.courses || []);
        } catch (error) {
            toast.error('Failed to fetch courses');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (courseId, title) => {
        if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

        try {
            await api.delete(`/courses/${courseId}`);
            toast.success('Course deleted successfully');
            setCourses(courses.filter(c => c._id !== courseId));
        } catch (error) {
            toast.error('Failed to delete course');
        }
    };

    const handleTogglePublish = async (course) => {
        try {
            await api.patch(`/courses/${course._id}`, { is_published: !course.is_published });
            toast.success(`Course ${course.is_published ? 'unpublished' : 'published'} successfully`);
            fetchCourses();
        } catch (error) {
            toast.error('Failed to update course');
        }
    };

    const filteredCourses = courses.filter(course =>
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );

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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Course Management</h1>
                <Link to="/courses/new" className="btn-primary inline-flex items-center gap-2">
                    <FaPlus /> Add New Course
                </Link>
            </div>

            {/* Search & Filters */}
            <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="relative">
                    <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search courses by title or category..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field pl-12"
                    />
                </div>
            </div>

            {/* Courses Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map(course => (
                    <div key={course._id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
                        <div className="relative">
                            <img
                                src={course.thumbnail_url || 'https://via.placeholder.com/400x200?text=No+Thumbnail'}
                                alt={course.title}
                                className="w-full h-40 object-cover"
                            />
                            <span className={`absolute top-2 right-2 px-2 py-1 text-xs rounded-full ${course.is_published ? 'bg-green-500 text-white' : 'bg-yellow-500 text-white'}`}>
                                {course.is_published ? 'Published' : 'Draft'}
                            </span>
                        </div>
                        <div className="p-4">
                            <h3 className="font-semibold text-lg truncate">{course.title}</h3>
                            <p className="text-gray-500 text-sm mt-1">{course.category || 'Uncategorized'}</p>
                            <div className="flex items-center justify-between mt-3">
                                <span className="text-xl font-bold text-primary">₹{course.final_price}</span>
                                <span className="text-sm text-gray-500">{course.enrollment_count || 0} enrolled</span>
                            </div>
                            <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                                <button
                                    onClick={() => navigate(`/courses/${course.slug}/edit`)}
                                    className="flex-1 btn-secondary text-sm py-2 inline-flex items-center justify-center gap-1"
                                >
                                    <FaEdit /> Edit
                                </button>
                                <button
                                    onClick={() => handleTogglePublish(course)}
                                    className="flex-1 btn-primary text-sm py-2"
                                >
                                    {course.is_published ? 'Unpublish' : 'Publish'}
                                </button>
                                <button
                                    onClick={() => handleDelete(course._id, course.title)}
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                >
                                    <FaTrash />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredCourses.length === 0 && (
                <div className="text-center py-12 bg-white rounded-xl">
                    <p className="text-gray-500">{searchQuery ? 'No courses found matching your search.' : 'No courses yet. Create your first course!'}</p>
                </div>
            )}
        </div>
    );
};

export default Courses;
