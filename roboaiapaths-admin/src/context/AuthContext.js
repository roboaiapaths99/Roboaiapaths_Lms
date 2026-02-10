import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if admin is logged in on mount
        const token = localStorage.getItem('adminToken');
        const savedAdmin = localStorage.getItem('adminUser');

        if (token && savedAdmin) {
            setAdmin(JSON.parse(savedAdmin));
        }
        setLoading(false);
    }, []);

    const login = async (phone, otp) => {
        const { data } = await api.post('/auth/verify-otp', { phone, otp });

        // Check if user is admin
        if (data.data.user.role !== 'admin') {
            throw new Error('Access denied. Admin only.');
        }

        // Store token and user
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminUser', JSON.stringify(data.data.user));
        setAdmin(data.data.user);

        return data;
    };

    const sendOtp = async (phone) => {
        const { data } = await api.post('/auth/send-otp', { phone, purpose: 'login' });
        return data;
    };

    const logout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        setAdmin(null);
        api.post('/auth/logout').catch(() => { }); // Fire and forget
    };

    return (
        <AuthContext.Provider value={{ admin, loading, login, logout, sendOtp, isAuthenticated: !!admin }}>
            {children}
        </AuthContext.Provider>
    );
};
