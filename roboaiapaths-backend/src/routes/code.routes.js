const express = require('express');
const codeController = require('../controllers/codeController');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Public/Shared
router.post('/validate', codeController.validateCode);

// Protected routes
router.use(authMiddleware.protect);

router.post('/redeem', codeController.redeemCode);
router.get('/my-school-codes', codeController.getSchoolCodes);

module.exports = router;
