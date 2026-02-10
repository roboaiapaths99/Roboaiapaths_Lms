import React, { useState, useEffect } from 'react';
import { FaSearch, FaUserShield, FaUserGraduate, FaTrash, FaEye } from 'react-icons/fa';
import api from '../utils/api';
import { toast } from 'react-toastify';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, [currentPage]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const { data } = await api.get(`/admin/users?page=${currentPage}&limit=20`);
            setUsers(data.data.users || []);
            setTotalPages(data.totalPages || 1);
        } catch (error) {
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        try {
            await api.patch(`/admin/users/${userId}/role`, { role: newRole });
            toast.success('Role updated successfully');
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update role');
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;

        try {
            await api.delete(`/admin/users/${userId}`);
            toast.success('User deleted');
            fetchUsers();
        } catch (error) {
            toast.error('Failed to delete user');
        }
    };

    const viewUserDetails = async (userId) => {
        try {
            const { data } = await api.get(`/admin/users/${userId}`);
            setSelectedUser(data.data);
            setShowModal(true);
        } catch (error) {
            toast.error('Failed to fetch user details');
        }
    };

    const filteredUsers = users.filter(user =>
        user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.phone?.includes(searchQuery)
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
                <span className="text-gray-500">{users.length} users</span>
            </div>

            {/* Search */}
            <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="relative">
                    <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name, email, or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field pl-12"
                    />
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">User</th>
                                <th className="table-header">Phone</th>
                                <th className="table-header">Role</th>
                                <th className="table-header">Verified</th>
                                <th className="table-header">Joined</th>
                                <th className="table-header">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-8 text-gray-500">Loading...</td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-8 text-gray-500">No users found</td>
                                </tr>
                            ) : filteredUsers.map(user => (
                                <tr key={user._id} className="hover:bg-gray-50">
                                    <td className="table-cell">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${user.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                                                {user.role === 'admin' ? <FaUserShield /> : <FaUserGraduate />}
                                            </div>
                                            <div>
                                                <p className="font-medium">{user.name}</p>
                                                <p className="text-sm text-gray-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="table-cell">{user.phone}</td>
                                    <td className="table-cell">
                                        <select
                                            value={user.role}
                                            onChange={(e) => handleRoleChange(user._id, e.target.value)}
                                            className={`px-3 py-1 rounded-full text-xs font-medium border-0 ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}
                                        >
                                            <option value="student">Student</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </td>
                                    <td className="table-cell">
                                        <span className={`px-2 py-1 rounded-full text-xs ${user.phone_verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {user.phone_verified ? 'Verified' : 'Pending'}
                                        </span>
                                    </td>
                                    <td className="table-cell text-sm text-gray-500">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="table-cell">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => viewUserDetails(user._id)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                            >
                                                <FaEye />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user._id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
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

            {/* User Details Modal */}
            {showModal && selectedUser && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="text-xl font-bold">User Details</h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div><span className="text-gray-500 text-sm">Name</span><p className="font-medium">{selectedUser.user?.name}</p></div>
                                <div><span className="text-gray-500 text-sm">Email</span><p className="font-medium">{selectedUser.user?.email}</p></div>
                                <div><span className="text-gray-500 text-sm">Phone</span><p className="font-medium">{selectedUser.user?.phone}</p></div>
                                <div><span className="text-gray-500 text-sm">Role</span><p className="font-medium capitalize">{selectedUser.user?.role}</p></div>
                            </div>

                            <div>
                                <h3 className="font-semibold mb-3">Enrolled Courses ({selectedUser.enrollments?.length || 0})</h3>
                                {selectedUser.enrollments?.length > 0 ? (
                                    <div className="space-y-2">
                                        {selectedUser.enrollments.map(e => (
                                            <div key={e._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                                <img src={e.course_id?.thumbnail_url || 'https://via.placeholder.com/60x40'} alt="" className="w-16 h-10 object-cover rounded" />
                                                <div>
                                                    <p className="font-medium">{e.course_id?.title}</p>
                                                    <p className="text-sm text-gray-500">Enrolled: {new Date(e.enrolled_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500">No enrollments</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Users;
