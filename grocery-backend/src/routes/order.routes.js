const express = require('express');
const router = express.Router();
const { orderController } = require('../controllers/order.controller');

// Create order
router.post('/', orderController.createOrder);

// Get all orders (Admin)
router.get('/', orderController.getAllOrders);

// Get user specific orders
router.get('/user/:userId', orderController.getUserOrders);

// Get specific order details
router.get('/:id', orderController.getOrderDetails);

// Update order status
router.put('/:id/status', orderController.updateStatus);

module.exports = router;
