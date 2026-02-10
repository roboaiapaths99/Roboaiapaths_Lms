import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaLock, FaPhone, FaKey } from 'react-icons/fa';

const Login = () => {
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState('phone'); // 'phone' or 'otp'
    const [loading, setLoading] = useState(false);
    const { sendOtp, login } = useAuth();
    const navigate = useNavigate();

    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (!phone || phone.length < 10) {
            toast.error('Please enter a valid phone number');
            return;
        }

        setLoading(true);
        try {
            await sendOtp(phone);
            toast.success('OTP sent successfully!');
            setStep('otp');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (!otp || otp.length < 4) {
            toast.error('Please enter a valid OTP');
            return;
        }

        setLoading(true);
        try {
            await login(phone, otp);
            toast.success('Login successful!');
            navigate('/');
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                        <FaLock className="text-white text-2xl" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
                    <p className="text-gray-500 mt-2">RoboAIPaths Learning Management</p>
                </div>

                {step === 'phone' ? (
                    <form onSubmit={handleSendOtp} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Phone Number
                            </label>
                            <div className="relative">
                                <FaPhone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="Enter your phone number"
                                    className="input-field pl-12"
                                    required
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Sending...' : 'Send OTP'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Enter OTP
                            </label>
                            <div className="relative">
                                <FaKey className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="Enter 6-digit OTP"
                                    className="input-field pl-12 tracking-wider"
                                    maxLength={6}
                                    required
                                />
                            </div>
                            <p className="text-sm text-gray-500 mt-2">
                                OTP sent to {phone}
                                <button
                                    type="button"
                                    onClick={() => setStep('phone')}
                                    className="text-primary ml-2 hover:underline"
                                >
                                    Change
                                </button>
                            </p>
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Verifying...' : 'Login'}
                        </button>
                        <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={loading}
                            className="w-full btn-secondary py-3"
                        >
                            Resend OTP
                        </button>
                    </form>
                )}

                {/* DEV MODE - Remove in production */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                    <p className="text-xs text-gray-400 text-center mb-3">Development Mode</p>
                    <button
                        type="button"
                        onClick={() => {
                            // Mock admin login for development
                            const mockAdmin = {
                                _id: '507f1f77bcf86cd799439012',
                                name: 'Dev Admin',
                                email: 'admin@roboaipaths.dev',
                                phone: '9999999999',
                                role: 'admin'
                            };
                            localStorage.setItem('adminToken', 'dev-token-admin-bypass');
                            localStorage.setItem('adminUser', JSON.stringify(mockAdmin));
                            toast.success('Dev Mode: Logged in as Admin');
                            window.location.href = '/';
                        }}
                        className="w-full py-2 px-4 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                        🔧 Skip Login (Dev Mode)
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;
