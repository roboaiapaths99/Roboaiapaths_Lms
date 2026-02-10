const express = require('express');
const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

router.post(
    '/initiate',
    authMiddleware.protect,
    paymentController.initiatePayment
);

// PayU callbacks are public (POST)
router.post('/verify', paymentController.verifyPayment);

module.exports = router;
