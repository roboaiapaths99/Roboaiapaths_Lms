import React, { useState, useEffect } from 'react';
import { FaPlus, FaCopy, FaTrash, FaExchangeAlt, FaTicketAlt } from 'react-icons/fa';
import api from '../utils/api';
import { toast } from 'react-toastify';

const ActivationCodes = () => {
    const [codes, setCodes] = useState([]);
    const [courses, setCourses] = useState([]);
    const [schools, setSchools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showGenModal, setShowGenModal] = useState(false);
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [transferCodeId, setTransferCodeId] = useState(null);
    const [transferCourseId, setTransferCourseId] = useState('');

    const [genForm, setGenForm] = useState({
        courseId: '',
        kitType: 'basic',
        count: 5,
        maxUses: 1,
        codeType: 'single',
        schoolId: ''
    });

    useEffect(() => {
        fetchCodes();
        fetchCourses();
        fetchSchools();
    }, []);

    const fetchCodes = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/admin/codes');
            setCodes(data.data.codes || []);
        } catch (error) {
            toast.error('Failed to fetch codes');
        } finally {
            setLoading(false);
        }
    };

    const fetchCourses = async () => {
        try {
            const { data } = await api.get('/courses');
            setCourses(data.data.courses || []);
        } catch (error) {
            console.error('Failed to fetch courses');
        }
    };

    const fetchSchools = async () => {
        try {
            const { data } = await api.get('/admin/users?limit=1000'); // Fetch all users then filter
            const allUsers = data.data.users || [];
            const schoolUsers = allUsers.filter(u => u.user_type === 'school');
            setSchools(schoolUsers);
        } catch (error) {
            console.error('Failed to fetch schools');
        }
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!genForm.courseId) {
            toast.error('Please select a course');
            return;
        }
        try {
            const { data } = await api.post('/admin/codes/generate', {
                courseId: genForm.courseId,
                kitType: genForm.kitType,
                quantity: genForm.count,
                maxUses: genForm.maxUses,
                codeType: genForm.codeType,
                schoolId: genForm.schoolId || null
            });
            toast.success(`${data.data.codes.length} codes generated!`);
            setShowGenModal(false);
            setGenForm({ courseId: '', kitType: 'basic', count: 5, maxUses: 1, codeType: 'single', schoolId: '' });
            fetchCodes();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to generate codes');
        }
    };

    const handleDeactivate = async (codeId) => {
        if (!window.confirm('Deactivate this code?')) return;
        try {
            await api.patch(`/admin/codes/${codeId}/deactivate`);
            toast.success('Code deactivated');
            fetchCodes();
        } catch (error) {
            toast.error('Failed to deactivate');
        }
    };

    const handleTransfer = async () => {
        if (!transferCourseId) {
            toast.error('Select a course to transfer to');
            return;
        }
        try {
            await api.patch(`/admin/codes/${transferCodeId}/transfer`, { newCourseId: transferCourseId });
            toast.success('Code transferred');
            setShowTransferModal(false);
            setTransferCodeId(null);
            setTransferCourseId('');
            fetchCodes();
        } catch (error) {
            toast.error('Failed to transfer');
        }
    };

    const copyCode = (code) => {
        navigator.clipboard.writeText(code);
        toast.success('Copied!');
    };

    const getStatusBadge = (code) => {
        if (!code.is_active) return <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">Inactive</span>;
        if (code.current_uses >= code.max_uses) return <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">Exhausted</span>;
        return <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">Active</span>;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Activation Codes</h1>
                    <p className="text-gray-500 mt-1">{codes.length} total codes</p>
                </div>
                <button
                    onClick={() => setShowGenModal(true)}
                    className="btn-primary flex items-center gap-2"
                >
                    <FaPlus /> Generate Codes
                </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="stat-card">
                    <p className="text-gray-500 text-sm">Total</p>
                    <h3 className="text-2xl font-bold">{codes.length}</h3>
                </div>
                <div className="stat-card">
                    <p className="text-gray-500 text-sm">Active</p>
                    <h3 className="text-2xl font-bold text-green-600">{codes.filter(c => c.is_active && c.current_uses < c.max_uses).length}</h3>
                </div>
                <div className="stat-card">
                    <p className="text-gray-500 text-sm">Used</p>
                    <h3 className="text-2xl font-bold text-yellow-600">{codes.filter(c => c.current_uses >= c.max_uses).length}</h3>
                </div>
                <div className="stat-card">
                    <p className="text-gray-500 text-sm">Inactive</p>
                    <h3 className="text-2xl font-bold text-red-600">{codes.filter(c => !c.is_active).length}</h3>
                </div>
            </div>

            {/* Codes Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">Code</th>
                                <th className="table-header">Course</th>
                                <th className="table-header">Kit Type</th>
                                <th className="table-header">Usage</th>
                                <th className="table-header">Status</th>
                                <th className="table-header">Created</th>
                                <th className="table-header">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan="7" className="text-center py-8 text-gray-500">Loading...</td></tr>
                            ) : codes.length === 0 ? (
                                <tr><td colSpan="7" className="text-center py-8 text-gray-500">No codes generated yet</td></tr>
                            ) : codes.map(code => (
                                <tr key={code._id} className="hover:bg-gray-50">
                                    <td className="table-cell">
                                        <div className="flex items-center gap-2">
                                            <FaTicketAlt className="text-primary" />
                                            <code className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{code.code}</code>
                                            <button onClick={() => copyCode(code.code)} className="text-gray-400 hover:text-primary">
                                                <FaCopy size={12} />
                                            </button>
                                        </div>
                                    </td>
                                    <td className="table-cell text-sm">{code.assigned_course_id?.title || 'N/A'}</td>
                                    <td className="table-cell">
                                        <span className="capitalize text-sm">{code.kit_type || 'basic'}</span>
                                    </td>
                                    <td className="table-cell">
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-primary rounded-full"
                                                    style={{ width: `${(code.current_uses / code.max_uses) * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-gray-500">{code.current_uses}/{code.max_uses}</span>
                                        </div>
                                    </td>
                                    <td className="table-cell">{getStatusBadge(code)}</td>
                                    <td className="table-cell text-sm text-gray-500">
                                        {new Date(code.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="table-cell">
                                        <div className="flex gap-1">
                                            <button
                                                onClick={() => {
                                                    setTransferCodeId(code._id);
                                                    setShowTransferModal(true);
                                                }}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                title="Transfer"
                                            >
                                                <FaExchangeAlt size={14} />
                                            </button>
                                            {code.is_active && (
                                                <button
                                                    onClick={() => handleDeactivate(code._id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                    title="Deactivate"
                                                >
                                                    <FaTrash size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Generate Modal */}
            {showGenModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-md">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="text-xl font-bold">Generate Codes</h2>
                            <button onClick={() => setShowGenModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
                        </div>
                        <form onSubmit={handleGenerate} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course *</label>
                                <select
                                    value={genForm.courseId}
                                    onChange={e => setGenForm({ ...genForm, courseId: e.target.value })}
                                    className="input-field"
                                    required
                                >
                                    <option value="">Select Course</option>
                                    {courses.map(c => (
                                        <option key={c._id} value={c._id}>{c.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Kit Type</label>
                                <select
                                    value={genForm.kitType}
                                    onChange={e => setGenForm({ ...genForm, kitType: e.target.value })}
                                    className="input-field"
                                >
                                    <option value="basic">Basic</option>
                                    <option value="advanced">Advanced</option>
                                    <option value="premium">Premium</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Number of Codes</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="100"
                                        value={genForm.count}
                                        onChange={e => setGenForm({ ...genForm, count: parseInt(e.target.value) || 1 })}
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Uses Each</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="1000"
                                        value={genForm.maxUses}
                                        onChange={e => setGenForm({ ...genForm, maxUses: parseInt(e.target.value) || 1 })}
                                        className="input-field"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Code Type</label>
                                <select
                                    value={genForm.codeType}
                                    onChange={e => setGenForm({ ...genForm, codeType: e.target.value })}
                                    className="input-field"
                                >
                                    <option value="single">Single Use</option>
                                    <option value="multi">Multi Use</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Assign to School (Optional)</label>
                                <select
                                    value={genForm.schoolId}
                                    onChange={e => setGenForm({ ...genForm, schoolId: e.target.value })}
                                    className="input-field"
                                >
                                    <option value="">None (General Use)</option>
                                    {schools.map(s => (
                                        <option key={s._id} value={s._id}>{s.school_name || s.name}</option>
                                    ))}
                                </select>
                            </div>
                            <button type="submit" className="btn-primary w-full py-3">
                                Generate {genForm.count} Code{genForm.count > 1 ? 's' : ''}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Transfer Modal */}
            {showTransferModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-md">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="text-xl font-bold">Transfer Code</h2>
                            <button onClick={() => setShowTransferModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Transfer to Course</label>
                                <select
                                    value={transferCourseId}
                                    onChange={e => setTransferCourseId(e.target.value)}
                                    className="input-field"
                                >
                                    <option value="">Select Course</option>
                                    {courses.map(c => (
                                        <option key={c._id} value={c._id}>{c.title}</option>
                                    ))}
                                </select>
                            </div>
                            <button onClick={handleTransfer} className="btn-primary w-full py-3">
                                Transfer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ActivationCodes;
