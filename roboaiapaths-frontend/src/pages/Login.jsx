import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';

const Login = () => {
    const [step, setStep] = useState(1); // 1: Phone, 2: OTP
    const [loginType, setLoginType] = useState('student'); // 'student' or 'school' - Visual only, auth is same
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.search.split('=')[1] || '/dashboard';

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/auth/send-otp', { phone, purpose: 'login' });
            if (data.status === 'success') {
                setStep(2);
                toast.success(`OTP sent to ${phone}`);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const success = await login(phone, otp);
            if (success) {
                toast.success('Login successful!');
                navigate(from);
            } else {
                toast.error('Login failed');
            }
        } catch (error) {
            toast.error('Invalid OTP or login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[85vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl">
                <div>
                    <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900">
                        {step === 1 ? 'Welcome Back' : 'Verify Identity'}
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        {step === 1 ? 'Sign in to access your courses' : 'Secure login verification'}
                    </p>
                </div>

                {step === 1 && (
                    <div className="flex justify-center gap-4 mb-6">
                        <button
                            onClick={() => setLoginType('student')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${loginType === 'student'
                                ? 'bg-primary text-white shadow-md'
                                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                }`}
                        >
                            👨‍🎓 Student
                        </button>
                        <button
                            onClick={() => setLoginType('school')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${loginType === 'school'
                                ? 'bg-primary text-white shadow-md'
                                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                }`}
                        >
                            🏫 School / Institute
                        </button>
                    </div>
                )}

                {step === 1 ? (
                    <form className="mt-8 space-y-6" onSubmit={handleSendOTP}>
                        <div className="rounded-md shadow-sm -space-y-px">
                            <Input
                                label={loginType === 'school' ? "Registered School Phone" : "Mobile Number"}
                                name="phone"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+91 9999999999"
                                required
                            />
                        </div>

                        <Button type="submit" className="w-full" loading={loading}>
                            Send Login Code
                        </Button>

                        <div className="flex items-center justify-center">
                            <div className="text-sm">
                                <span className="text-gray-500">New here? </span>
                                <Link to="/register" className="font-medium text-primary hover:text-primary/80">
                                    Create an account
                                </Link>
                            </div>
                        </div>
                    </form>
                ) : (
                    <form className="mt-8 space-y-6" onSubmit={handleVerifyOTP}>
                        <div className="text-center mb-4">
                            <p className="text-sm text-gray-600">
                                We sent a code to <span className="font-bold">{phone}</span>
                            </p>
                        </div>

                        <Input
                            label="Enter OTP"
                            name="otp"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="• • • • • •"
                            className="text-center text-2xl tracking-widest"
                            required
                        />

                        <Button type="submit" className="w-full" loading={loading}>
                            Verify & Login
                        </Button>

                        <div className="flex justify-between items-center text-sm mt-4">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ← Use different number
                            </button>
                            <button
                                type="button"
                                onClick={handleSendOTP}
                                className="font-medium text-primary hover:text-primary/80"
                            >
                                Resend Code
                            </button>
                        </div>
                    </form>
                )}

                {/* DEV MODE - Quick Login Bypass */}
                <div className="mt-6 pt-6 border-t border-dashed border-gray-200">
                    <p className="text-xs text-gray-400 text-center mb-3">⚙️ Development Mode</p>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                const mockUser = {
                                    _id: '507f1f77bcf86cd799439011',
                                    name: 'Dev Student',
                                    email: 'student@roboaipaths.dev',
                                    phone: '8888888888',
                                    role: 'student',
                                    user_type: 'individual'
                                };
                                localStorage.setItem('token', 'dev-token-student-bypass');
                                localStorage.setItem('user', JSON.stringify(mockUser));
                                toast.success('Dev: Logged in as Student');
                                window.location.href = '/dashboard';
                            }}
                            className="flex-1 py-2 px-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-xs font-medium transition-colors"
                        >
                            🎓 Student
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                const mockUser = {
                                    _id: '507f1f77bcf86cd799439012',
                                    name: 'Dev School',
                                    email: 'school@roboaipaths.dev',
                                    phone: '7777777777',
                                    role: 'student',
                                    user_type: 'school',
                                    school_name: 'Demo School'
                                };
                                localStorage.setItem('token', 'dev-token-student-bypass');
                                localStorage.setItem('user', JSON.stringify(mockUser));
                                toast.success('Dev: Logged in as School');
                                window.location.href = '/dashboard';
                            }}
                            className="flex-1 py-2 px-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-xs font-medium transition-colors"
                        >
                            🏫 School
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                const mockUser = {
                                    _id: '507f1f77bcf86cd799439012',
                                    name: 'Dev Admin',
                                    email: 'admin@roboaipaths.dev',
                                    phone: '9999999999',
                                    role: 'admin',
                                    user_type: 'admin'
                                };
                                localStorage.setItem('token', 'dev-token-admin-bypass');
                                localStorage.setItem('user', JSON.stringify(mockUser));
                                toast.success('Dev: Logged in as Admin');
                                window.location.href = '/admin';
                            }}
                            className="flex-1 py-2 px-3 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium transition-colors"
                        >
                            🛡️ Admin
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
