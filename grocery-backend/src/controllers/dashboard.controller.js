const db = require('../config/db');

const getDashboardStats = async (req, res) => {
    try {
        // Fetch counts from database
        const usersCount = await db.query('SELECT COUNT(*) FROM users');
        const ordersCount = await db.query('SELECT COUNT(*) FROM orders');
        const productsCount = await db.query('SELECT COUNT(*) FROM products');
        const categoriesCount = await db.query('SELECT COUNT(*) FROM categories');
        const reviewsCount = await db.query('SELECT COUNT(*) FROM reviews');

        // Fetch low stock count (less than 10)
        const lowStockCount = await db.query('SELECT COUNT(*) FROM products WHERE stock_quantity < 10 AND is_active = TRUE');

        // Fetch total revenue
        const revenueResult = await db.query('SELECT SUM(total_amount) as total FROM orders WHERE status != \'cancelled\'');

        // Fetch avg rating
        const ratingResult = await db.query('SELECT AVG(rating) as avg FROM reviews');

        res.json({
            success: true,
            stats: {
                users: parseInt(usersCount.rows[0].count),
                orders: parseInt(ordersCount.rows[0].count),
                products: parseInt(productsCount.rows[0].count),
                lowStock: parseInt(lowStockCount.rows[0].count),
                categories: parseInt(categoriesCount.rows[0].count),
                reviews: parseInt(reviewsCount.rows[0].count),
                revenue: parseFloat(revenueResult.rows[0].total || 0).toFixed(2),
                avgRating: parseFloat(ratingResult.rows[0].avg || 0).toFixed(1)
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
    }
};

const getRecentLogins = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                lh.id, 
                u.full_name as name, 
                u.email, 
                lh.login_at as "time", 
                lh.ip_address as ip,
                lh.user_agent
            FROM login_history lh
            JOIN users u ON lh.user_id = u.id
            ORDER BY lh.login_at DESC
            LIMIT 10
        `);
        res.json({ success: true, logins: result.rows });
    } catch (error) {
        console.error('Error fetching recent logins:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch recent logins' });
    }
};

module.exports = { getDashboardStats, getRecentLogins };
