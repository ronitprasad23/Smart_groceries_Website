const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlist.controller');

// Route to toggle a product in the wishlist (add if missing, remove if present)
router.post('/toggle', wishlistController.toggleWishlist);

// Route to get all wishlist items for a specific user
router.get('/user/:userId', wishlistController.getWishlist);

module.exports = router;
