const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.post('/initiate-payment', paymentController.initiatePayment);
router.post('/verify-payment', paymentController.verifyPayment);
router.get('/invoice/:orderId', paymentController.getInvoice);

module.exports = router;
