import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';

const Register = () => {
    const [step, setStep] = useState(1); // 1: Details, 2: OTP
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: ''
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
            const { data } = await api.post('/auth/send-otp', { phone: formData.phone });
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
            const success = await register({ ...formData, otp });
            if (success) {
                toast.success('Registration successful!');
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
        <div className="min-h-[80vh] flex items-center justify-center">
            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
                <h2 className="text-2xl font-bold text-center mb-6">
                    {step === 1 ? 'Create an Account' : 'Verify OTP'}
                </h2>

                {step === 1 ? (
                    <form onSubmit={handleSendOTP}>
                        <Input
                            label="Full Name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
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
                        <Button type="submit" className="w-full" loading={loading}>
                            Continue
                        </Button>
                        <p className="text-center mt-4 text-sm text-gray-600">
                            Already have an account? <Link to="/login" className="text-primary hover:underline">Login</Link>
                        </p>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOTP}>
                        <p className="text-center mb-4 text-gray-600">
                            Enter the code sent to {formData.phone}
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
                            Verify & Register
                        </Button>
                        <div className="text-center mt-4">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-gray-500 hover:text-gray-700 text-sm"
                            >
                                Back to Details
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Register;
