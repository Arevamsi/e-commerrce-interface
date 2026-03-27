const express = require('express');
const router = express.Router();
const { register, login, getUser, getUsers, toggleUserStatus, changePassword } = require('../controllers/authController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, getUser);
router.patch('/change-password', auth, changePassword);

// Admin-only user management
router.get('/users', auth, admin, getUsers);
router.patch('/users/:id/toggle', auth, admin, toggleUserStatus);

module.exports = router;
