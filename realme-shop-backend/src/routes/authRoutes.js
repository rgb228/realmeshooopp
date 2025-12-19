// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const {
    register,
    login,
    getProfile,
    updateProfile,
    demoLogin
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Публичные роуты
router.post('/register', register);
router.post('/login', login);
router.post('/demo-login', demoLogin); // Демо-авторизация

// Защищенные роуты (требуют авторизации)
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

module.exports = router;