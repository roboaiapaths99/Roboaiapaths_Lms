import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';

const Register = () => {
    const [step, setStep] = useState(1); // 1: Details, 2: OTP
    const [userType, setUserType] = useState('individual'); // 'individual' or 'school'
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        schoolName: ''
    });
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/auth/send-otp', { phone: formData.phone, purpose: 'login' });
            if (data.status === 'success') {
                setStep(2);
                toast.success(`OTP sent to ${formData.phone}`);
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
            const registerData = {
                ...formData,
                otp,
                user_type: userType,
                // Map schoolName to appropriate backend field if needed, or backend can handle extra fields
                // user.model.js has school_name
                school_name: formData.schoolName
            };

            const success = await register(registerData);
            if (success) {
                toast.success('Registration successful! Welcome to RoboAIPaths.');
                navigate('/dashboard');
            } else {
                toast.error('Registration failed');
            }
        } catch (error) {
            toast.error('Invalid OTP or registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[85vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Create your account
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Join the future of robotics education
                    </p>
                </div>

                {step === 1 && (
                    <div className="flex justify-center gap-4 mb-6">
                        <button
                            onClick={() => setUserType('individual')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${userType === 'individual'
                                    ? 'bg-primary text-white shadow-md'
                                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                }`}
                        >
                            👨‍🎓 Student
                        </button>
                        <button
                            onClick={() => setUserType('school')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${userType === 'school'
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
                        <div className="space-y-4">
                            <Input
                                label={userType === 'school' ? "Contact Person Name" : "Full Name"}
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                            {userType === 'school' && (
                                <Input
                                    label="School / Institute Name"
                                    name="schoolName"
                                    value={formData.schoolName}
                                    onChange={handleChange}
                                    required
                                />
                            )}
                            <Input
                                label="Email Address"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                            <Input
                                label="Phone Number"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+91 9999999999"
                                required
                            />
                        </div>

                        <Button type="submit" className="w-full" loading={loading}>
                            Continue
                        </Button>

                        <div className="flex items-center justify-center">
                            <div className="text-sm">
                                <span className="text-gray-500">Already have an account? </span>
                                <Link to="/login" className="font-medium text-primary hover:text-primary/80">
                                    Sign in
                                </Link>
                            </div>
                        </div>
                    </form>
                ) : (
                    <form className="mt-8 space-y-6" onSubmit={handleVerifyOTP}>
                        <div className="text-center mb-4">
                            <p className="text-sm text-gray-600">
                                We sent a verification code to <br />
                                <span className="font-bold text-gray-900">{formData.phone}</span>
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
                            Verify & Create Account
                        </Button>

                        <div className="flex justify-between items-center text-sm mt-4">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ← Change Details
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
            </div>
        </div>
    );
};

export default Register;
