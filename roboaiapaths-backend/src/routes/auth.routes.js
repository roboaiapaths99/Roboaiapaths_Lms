const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/send-otp', authController.sendOTP);
router.post('/verify-otp', authController.verifyOTP);
router.post('/logout', authController.logout);

// Protected routes
router.use(authMiddleware.protect);
router.get('/me', authController.getMe);

module.exports = router;
