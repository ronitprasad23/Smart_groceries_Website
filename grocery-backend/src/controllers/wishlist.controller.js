const db = require('../config/db');

exports.toggleWishlist = async (req, res) => {
    try {
        const { userId, productId } = req.body;

        if (!userId || !productId) {
            return res.status(400).json({ message: "User ID and Product ID are required." });
        }

        // Check if the item is already in the wishlist
        const checkQuery = 'SELECT * FROM wishlists WHERE user_id = $1 AND product_id = $2';
        const checkResult = await db.query(checkQuery, [userId, productId]);

        if (checkResult.rows.length > 0) {
            // Item exists, so we remove it (unlike)
            const deleteQuery = 'DELETE FROM wishlists WHERE user_id = $1 AND product_id = $2 RETURNING *';
            await db.query(deleteQuery, [userId, productId]);
            return res.status(200).json({ message: "Product removed from wishlist", action: "removed", productId });
        } else {
            // Item does not exist, so we add it (like)
            const insertQuery = 'INSERT INTO wishlists (user_id, product_id) VALUES ($1, $2) RETURNING *';
            await db.query(insertQuery, [userId, productId]);
            return res.status(201).json({ message: "Product added to wishlist", action: "added", productId });
        }
    } catch (error) {
        console.error("Error toggling wishlist:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

exports.getWishlist = async (req, res) => {
    try {
        const userId = req.params.userId;

        const query = `
            SELECT p.*, w.created_at as favorited_at
            FROM wishlists w
            JOIN products p ON w.product_id = p.id
            WHERE w.user_id = $1
            ORDER BY w.created_at DESC
        `;

        const result = await db.query(query, [userId]);
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error fetching wishlist:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
