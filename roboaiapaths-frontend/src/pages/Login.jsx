import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';

const Login = () => {
    const [step, setStep] = useState(1); // 1: Phone, 2: OTP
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
            const { data } = await api.post('/auth/send-otp', { phone });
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
        <div className="min-h-[70vh] flex items-center justify-center">
            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
                <h2 className="text-2xl font-bold text-center mb-6">
                    {step === 1 ? 'Login to Your Account' : 'Verify OTP'}
                </h2>

                {step === 1 ? (
                    <form onSubmit={handleSendOTP}>
                        <Input
                            label="Phone Number"
                            name="phone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 9999999999"
                            required
                        />
                        <Button type="submit" className="w-full" loading={loading}>
                            Send OTP
                        </Button>
                        <p className="text-center mt-4 text-sm text-gray-600">
                            Don't have an account? <Link to="/register" className="text-primary hover:underline">Register</Link>
                        </p>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOTP}>
                        <p className="text-center mb-4 text-gray-600">
                            Enter the code sent to {phone}
                        </p>
                        <Input
                            label="OTP Code"
                            name="otp"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="123456"
                            required
                        />
                        <Button type="submit" className="w-full" loading={loading}>
                            Verify & Login
                        </Button>
                        <div className="text-center mt-4 flex justify-between text-sm">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                Change Phone
                            </button>
                            <button
                                type="button"
                                onClick={handleSendOTP}
                                className="text-primary hover:underline"
                            >
                                Resend OTP
                            </button>
                        </div>
                    </form>
                )}

                {/* DEV MODE - Remove in production */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                    <p className="text-xs text-gray-400 text-center mb-3">Development Mode</p>
                    <button
                        type="button"
                        onClick={() => {
                            // Mock student login for development
                            const mockUser = {
                                _id: '507f1f77bcf86cd799439011',
                                name: 'Dev Student',
                                email: 'student@roboaipaths.dev',
                                phone: '8888888888',
                                role: 'student'
                            };
                            localStorage.setItem('token', 'dev-token-student-bypass');
                            localStorage.setItem('user', JSON.stringify(mockUser));
                            toast.success('Dev Mode: Logged in as Student');
                            window.location.href = '/dashboard';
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
