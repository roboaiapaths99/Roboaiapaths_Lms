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

exports.createSendToken = (user, statusCode, res) => {
    const token = signToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    const cookieOptions = {
        expires: new Date(
            // Convert '7d' etc to milliseconds logic needed or use static
            Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
        ),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production'
    };

    res.cookie('jwt', token, cookieOptions);

    // Also send refresh token in cookie or just body? 
    // Standard: Access token in memory/short-lived cookie, Refresh token in httpOnly cookie.
    // For simplicity here, we'll put the refresh token in a separate httpOnly cookie
    const refreshCookieOptions = {
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/api/auth/refresh-token' // Limit scope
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
