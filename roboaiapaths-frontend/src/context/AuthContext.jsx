import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkUserLoggedIn();
    }, []);

    const checkUserLoggedIn = async () => {
        try {
            const token = localStorage.getItem('token');
            if (token) {
                // Dev mode bypass
                if (token.startsWith('dev-token-')) {
                    const storedUser = localStorage.getItem('user');
                    if (storedUser) {
                        setUser(JSON.parse(storedUser));
                    }
                    setLoading(false);
                    return;
                }
                const { data } = await api.get('/auth/me');
                if (data.status === 'success') {
                    setUser(data.data.user);
                }
            }
        } catch (error) {
            console.error('Check login failed', error);
            localStorage.removeItem('token');
        } finally {
            setLoading(false);
        }
    };

    const login = async (phone, otp) => {
        const { data } = await api.post('/auth/verify-otp', { phone, otp, purpose: 'login' });
        if (data.status === 'success') {
            localStorage.setItem('token', data.token);
            setUser(data.data.user);
            return true;
        }
        return false;
    };

    const register = async (userData) => {
        const { data } = await api.post('/auth/verify-otp', { ...userData });
        if (data.status === 'success') {
            localStorage.setItem('token', data.token);
            setUser(data.data.user);
            return true;
        }
        return false;
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (e) {
            // Ignore logout errors
        }
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const updateProfile = (updatedUser) => setUser(updatedUser);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
};
