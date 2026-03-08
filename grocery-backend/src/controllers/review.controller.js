const db = require('../config/db');

const reviewController = {
    // Create a new review
    createReview: async (req, res) => {
        const { user_id, product_id, rating, comment } = req.body;

        try {
            // Check if user already reviewed this product
            const existingReview = await db.query(
                `SELECT * FROM reviews WHERE user_id = $1 AND product_id = $2`,
                [user_id, product_id]
            );

            if (existingReview.rowCount > 0) {
                return res.status(400).json({ success: false, message: 'You have already reviewed this product' });
            }

            const newReview = await db.query(
                `INSERT INTO reviews (user_id, product_id, rating, comment) 
                 VALUES ($1, $2, $3, $4) RETURNING *`,
                [user_id, product_id, rating, comment]
            );

            res.json({ success: true, review: newReview.rows[0], message: 'Review submitted successfully' });
        } catch (error) {
            console.error('Create review error:', error);
            res.status(500).json({ success: false, message: 'Failed to submit review' });
        }
    },

    // Get all reviews for a specific user
    getUserReviews: async (req, res) => {
        const { userId } = req.params;
        try {
            const result = await db.query(
                `SELECT r.*, p.name as product_name, p.image_url as product_image, p.price 
                 FROM reviews r
                 JOIN products p ON r.product_id = p.id
                 WHERE r.user_id = $1 AND r.is_hidden = false
                 ORDER BY r.created_at DESC`,
                [userId]
            );

            res.json({ success: true, reviews: result.rows });
        } catch (error) {
            console.error('Fetch user reviews error:', error);
            res.status(500).json({ success: false, message: 'Failed to fetch user reviews' });
        }
    },

    // ADMIN: Get all reviews
    getAllReviews: async (req, res) => {
        try {
            const result = await db.query(
                `SELECT r.*, p.name as "productName", p.image_url as "productImage", u.full_name as "customerName"
                 FROM reviews r
                 JOIN products p ON r.product_id = p.id
                 JOIN users u ON r.user_id = u.id
                 ORDER BY r.created_at DESC`
            );
            res.json({ success: true, reviews: result.rows });
        } catch (error) {
            console.error('Fetch all reviews error:', error);
            res.status(500).json({ success: false, message: 'Failed to fetch all reviews' });
        }
    },

    // ADMIN: Toggle review visibility
    toggleReviewVisibility: async (req, res) => {
        const { id } = req.params;
        const { is_hidden } = req.body;
        try {
            const result = await db.query(
                `UPDATE reviews SET is_hidden = $1 WHERE id = $2 RETURNING *`,
                [is_hidden, id]
            );
            if (result.rowCount === 0) return res.status(404).json({ success: false, message: 'Review not found' });
            res.json({ success: true, review: result.rows[0], message: 'Review visibility updated' });
        } catch (error) {
            console.error('Toggle visibility error:', error);
            res.status(500).json({ success: false, message: 'Failed to toggle visibility' });
        }
    },

    // ADMIN: Delete a review
    deleteReview: async (req, res) => {
        const { id } = req.params;
        try {
            const result = await db.query(`DELETE FROM reviews WHERE id = $1 RETURNING *`, [id]);
            if (result.rowCount === 0) return res.status(404).json({ success: false, message: 'Review not found' });
            res.json({ success: true, message: 'Review deleted successfully' });
        } catch (error) {
            console.error('Delete review error:', error);
            res.status(500).json({ success: false, message: 'Failed to delete review' });
        }
    }
};

module.exports = { reviewController };
