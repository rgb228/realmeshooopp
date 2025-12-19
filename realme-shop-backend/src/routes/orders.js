// routes/orders.js
const express = require('express');
const router = express.Router();
const {
    createOrder,
    getUserOrders,
    getOrderById,
    updateOrderStatus,
    getDemoOrders
} = require('../controllers/orderController');
const { protect, admin, checkOwnership } = require('../middleware/authMiddleware');

// Защищенные роуты
router.post('/', protect, createOrder);
router.get('/my-orders', protect, getUserOrders);
router.get('/demo-orders', protect, getDemoOrders); // Демо-заказы
router.get('/:id', protect, checkOwnership('order'), getOrderById);

// Админ роуты
router.put('/:id/status', protect, admin, updateOrderStatus);
router.get('/user/:userId', protect, admin, getUserOrders);

module.exports = router;