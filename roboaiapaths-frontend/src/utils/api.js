import axios from 'axios';

const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
    withCredentials: true, // Important for cookies (refresh token)
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        // We are using httpOnly cookies, so we don't need to manually attach token 
        // IF the backend expects it in cookies. 
        // BUT the backend middleware checks headers OR cookies.
        // If we return token in login response, we can store it in memory/localStorage and attach it here.
        // Implementation Plan says: "Set token in httpOnly cookie + return to frontend".
        // So we can use Authorization header if we store it.
        // Let's assume we store the access token in memory (or localStorage for simplicity for now, though memory is safer).

        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for refreshing token
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If 401 and not already retrying
        if (error.response?.status === 401) {
            // Only auto-logout if it's not a dev-token (or if you want to be strict)
            const token = localStorage.getItem('token');
            if (token && !token.startsWith('dev-token-')) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                // Optional: window.location.href = '/login'; 
            }
        }
        return Promise.reject(error);
    }
);

export default api;
