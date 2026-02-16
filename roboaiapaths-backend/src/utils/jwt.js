const jwt = require('jsonwebtoken');

const signToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN
    });
};

const signRefreshToken = (id) => {
    return jwt.sign({ id }, process.env.REFRESH_TOKEN_SECRET, {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN
    });
};

exports.createSendToken = async (user, statusCode, req, res) => {
    const token = signToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // 2-Device Login Limit Logic
    const deviceInfo = req.headers['user-agent'] || 'Unknown Device';

    // Initialize if undefined
    if (!user.active_sessions) user.active_sessions = [];

    // Add new session
    user.active_sessions.push({
        token,
        device_info: deviceInfo,
        created_at: Date.now()
    });

    // Enforce limit: Keep only last 2 sessions
    if (user.active_sessions.length > 2) {
        // Remove the oldest session (first element)
        user.active_sessions.shift();
    }

    // Save user with new session info (skip validation for speed)
    await user.save({ validateBeforeSave: false });

    const cookieOptions = {
        expires: new Date(
            Date.now() + 24 * 60 * 60 * 1000 // 24 hours
        ),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production'
    };

    res.cookie('jwt', token, cookieOptions);

    const refreshCookieOptions = {
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // Match session expiry
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/api/auth/refresh-token'
    };

    res.cookie('refresh_token', refreshToken, refreshCookieOptions);

    // Remove password from output
    user.password = undefined;

    res.status(statusCode).json({
        status: 'success',
        token, // Send access token in body for client to store in memory
        data: {
            user
        }
    });
};
