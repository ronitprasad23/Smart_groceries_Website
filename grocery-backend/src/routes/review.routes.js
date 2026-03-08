const express = require('express');
const router = express.Router();
const { reviewController } = require('../controllers/review.controller');

// Create a review
router.post('/', reviewController.createReview);

// Get reviews written by a specific user
router.get('/user/:userId', reviewController.getUserReviews);

// ADMIN: Get all reviews
router.get('/all', reviewController.getAllReviews);

// ADMIN: Toggle review visibility
router.put('/:id/visibility', reviewController.toggleReviewVisibility);

// ADMIN: Delete a review
router.delete('/:id', reviewController.deleteReview);

module.exports = router;
