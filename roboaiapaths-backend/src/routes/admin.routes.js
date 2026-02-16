const express = require('express');
const adminController = require('../controllers/adminController');
const codeController = require('../controllers/codeController');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// All admin routes are protected and require admin role
router.use(authMiddleware.protect);
router.use(authMiddleware.restrictTo('admin'));

// Dashboard stats
router.get('/stats', adminController.getStats);

// User Management
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUser);
router.patch('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);

// Enrollment Management
router.get('/enrollments', adminController.getAllEnrollments);

// Activation Codes
router.get('/codes', adminController.getAllCodes);
router.post('/codes/generate', codeController.generateCodes);
router.patch('/codes/:id/deactivate', adminController.deactivateCode);
router.patch('/codes/:id/transfer', adminController.transferCode);

module.exports = router;
