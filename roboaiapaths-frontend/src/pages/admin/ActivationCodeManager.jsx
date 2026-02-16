import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { FaPlus, FaCopy, FaTrash } from 'react-icons/fa';

const ActivationCodeManager = () => {
    const [codes, setCodes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showGenModal, setShowGenModal] = useState(false);
    const [courses, setCourses] = useState([]);

    // Form State
    const [formData, setFormData] = useState({
        prefix: 'ROBO',
        kitType: '',
        quantity: 10,
        courseId: '',
        codeType: 'single_use'
    });

    useEffect(() => {
        fetchCodes();
        fetchCourses();
    }, []);

    const fetchCodes = async () => {
        try {
            const { data } = await api.get('/admin/codes'); // Need to implement this endpoint
            setCodes(data.data.codes);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error fetching codes');
        } finally {
            setLoading(false);
        }
    };

    const fetchCourses = async () => {
        try {
            const { data } = await api.get('/courses');
            setCourses(data.data.courses);
        } catch (error) {
            toast.error('Failed to load courses');
        }
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/admin/codes/generate', formData);
            toast.success(`Generated ${data.results} codes!`);
            setShowGenModal(false);
            fetchCodes();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Generation failed');
        }
    };

    const handleDeactivate = async (id) => {
        if (!window.confirm('Are you sure you want to deactivate this code?')) return;
        try {
            await api.patch(`/admin/codes/${id}/deactivate`);
            toast.success('Code deactivated');
            fetchCodes();
        } catch (error) {
            toast.error('Operation failed');
        }
    };

    const handleTransfer = async (id, courseId) => {
        const newCourseId = window.prompt('Enter New Course ID:');
        if (!newCourseId) return;
        try {
            await api.patch(`/admin/codes/${id}/transfer`, { courseId: newCourseId });
            toast.success('Code transferred');
            fetchCodes();
        } catch (error) {
            toast.error('Transfer failed');
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Activation Code Management</h1>
                    <p className="text-gray-500">Generate and track kit activation codes</p>
                </div>
                <button
                    onClick={() => setShowGenModal(true)}
                    className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold"
                >
                    <FaPlus /> Generate Bulk Codes
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm">Total Generated</p>
                    <p className="text-3xl font-bold">{codes.length}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm">Redeemed</p>
                    <p className="text-3xl font-bold text-green-600">{codes.reduce((acc, c) => acc + c.current_uses, 0)}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm">Active Available</p>
                    <p className="text-3xl font-bold text-blue-600">{codes.filter(c => c.is_active).length}</p>
                </div>
            </div>

            {/* List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="p-4 font-bold text-gray-700">Code</th>
                            <th className="p-4 font-bold text-gray-700">Kit Type</th>
                            <th className="p-4 font-bold text-gray-700">Course</th>
                            <th className="p-4 font-bold text-gray-700">Type</th>
                            <th className="p-4 font-bold text-gray-700">Usage</th>
                            <th className="p-4 font-bold text-gray-700">Status</th>
                            <th className="p-4 font-bold text-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {codes.map(code => (
                            <tr key={code._id} className="border-b hover:bg-gray-50 transition-colors">
                                <td className="p-4 font-mono font-bold text-primary">{code.code}</td>
                                <td className="p-4">{code.kit_type}</td>
                                <td className="p-4 text-sm max-w-xs truncate">{code.assigned_course_id?.title}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${code.code_type === 'multi_use' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                        {code.code_type.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-24 bg-gray-200 rounded-full h-2">
                                            <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(code.current_uses / code.max_uses) * 100}%` }}></div>
                                        </div>
                                        <span className="text-xs">{code.current_uses}/{code.max_uses}</span>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${code.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {code.is_active ? 'Active' : 'Deactivated'}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <button onClick={() => { navigator.clipboard.writeText(code.code); toast.info('Copied!'); }} className="text-gray-400 hover:text-primary mr-3" title="Copy"><FaCopy /></button>
                                    <button onClick={() => handleTransfer(code._id)} className="text-gray-400 hover:text-blue-500 mr-3" title="Transfer"><FaPlus className="rotate-45" /></button>
                                    <button
                                        onClick={() => handleDeactivate(code._id)}
                                        disabled={!code.is_active}
                                        className="text-gray-400 hover:text-red-500 disabled:opacity-30"
                                        title="Deactivate"
                                    >
                                        <FaTrash />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showGenModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl w-full max-w-md p-8 shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">Bulk Code Generation</h2>
                        <form onSubmit={handleGenerate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-1">Kit Type</label>
                                <input
                                    className="w-full p-2 border rounded-lg"
                                    placeholder="e.g. ARDUINO, ROBOT-V1"
                                    required
                                    value={formData.kitType}
                                    onChange={(e) => setFormData({ ...formData, kitType: e.target.value.toUpperCase() })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1">Assigned Course</label>
                                <select
                                    className="w-full p-2 border rounded-lg"
                                    required
                                    value={formData.courseId}
                                    onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                                >
                                    <option value="">Select Course</option>
                                    {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold mb-1">Quantity / Max Uses</label>
                                    <input
                                        type="number"
                                        className="w-full p-2 border rounded-lg"
                                        required
                                        min="1"
                                        value={formData.quantity}
                                        onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-1">Code Type</label>
                                    <select
                                        className="w-full p-2 border rounded-lg"
                                        value={formData.codeType}
                                        onChange={(e) => setFormData({ ...formData, codeType: e.target.value })}
                                    >
                                        <option value="single_use">Single Use (Batch)</option>
                                        <option value="multi_use">Multi Use (Master Code)</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-4 mt-8">
                                <button type="button" onClick={() => setShowGenModal(false)} className="flex-1 py-3 border rounded-xl font-bold">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-primary text-white rounded-xl font-bold">Generate</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ActivationCodeManager;
