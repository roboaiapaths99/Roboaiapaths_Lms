import React, { useState, useEffect } from 'react';
import { FaSearch, FaFilter, FaEye } from 'react-icons/fa';
import api from '../utils/api';
import { toast } from 'react-toastify';

const Enrollments = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [filter, setFilter] = useState({ courseId: '', status: '' });

    useEffect(() => {
        fetchEnrollments();
    }, [currentPage, filter]);

    const fetchEnrollments = async () => {
        try {
            setLoading(true);
            let url = `/admin/enrollments?page=${currentPage}&limit=20`;
            if (filter.courseId) url += `&courseId=${filter.courseId}`;

            const { data } = await api.get(url);
            setEnrollments(data.data.enrollments || []);
            setTotalPages(data.totalPages || 1);
        } catch (error) {
            toast.error('Failed to fetch enrollments');
        } finally {
            setLoading(false);
        }
    };

    const filteredEnrollments = enrollments.filter(e =>
        e.user_id?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.user_id?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.course_id?.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Enrollments</h1>
                <span className="text-gray-500">Total: {enrollments.length} records</span>
            </div>

            {/* Search */}
            <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="relative">
                    <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by student name, email, or course title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field pl-12"
                    />
                </div>
            </div>

            {/* Enrollments Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">Student</th>
                                <th className="table-header">Course</th>
                                <th className="table-header">Enrolled Date</th>
                                <th className="table-header">Progress</th>
                                <th className="table-header">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-8 text-gray-500">Loading...</td>
                                </tr>
                            ) : filteredEnrollments.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-8 text-gray-500">No enrollments found</td>
                                </tr>
                            ) : filteredEnrollments.map(enrollment => (
                                <tr key={enrollment._id} className="hover:bg-gray-50">
                                    <td className="table-cell">
                                        <div>
                                            <p className="font-medium">{enrollment.user_id?.name || 'Unknown'}</p>
                                            <p className="text-sm text-gray-500">{enrollment.user_id?.email}</p>
                                        </div>
                                    </td>
                                    <td className="table-cell">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={enrollment.course_id?.thumbnail_url || 'https://via.placeholder.com/60x40'}
                                                alt=""
                                                className="w-12 h-8 object-cover rounded"
                                            />
                                            <span className="font-medium">{enrollment.course_id?.title || 'Unknown Course'}</span>
                                        </div>
                                    </td>
                                    <td className="table-cell text-sm text-gray-500">
                                        {new Date(enrollment.enrolled_at).toLocaleDateString('en-IN', {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric'
                                        })}
                                    </td>
                                    <td className="table-cell">
                                        <div className="w-24">
                                            <div className="flex justify-between text-xs mb-1">
                                                <span>{enrollment.progress || 0}%</span>
                                            </div>
                                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-primary rounded-full"
                                                    style={{ width: `${enrollment.progress || 0}%` }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="table-cell">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${enrollment.is_completed
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-blue-100 text-blue-800'
                                            }`}>
                                            {enrollment.is_completed ? 'Completed' : 'In Progress'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex justify-between items-center px-6 py-4 border-t">
                    <p className="text-sm text-gray-500">Page {currentPage} of {totalPages}</p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="btn-secondary text-sm py-1 disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="btn-secondary text-sm py-1 disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Enrollments;
