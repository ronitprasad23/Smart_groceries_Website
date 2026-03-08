const db = require('../config/db');

const orderController = {
    // Create new order
    createOrder: async (req, res) => {
        const { userId, totalAmount, paymentMethod, shippingAddress, items } = req.body;

        if (!userId || !items || items.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid order data' });
        }

        try {
            // Start Transaction
            await db.query('BEGIN');

            // 1. Create Order record
            const orderResult = await db.query(
                `INSERT INTO orders (user_id, total_amount, payment_method, shipping_address, status) 
                 VALUES ($1, $2, $3, $4, 'pending') RETURNING id`,
                [userId, totalAmount, paymentMethod, shippingAddress]
            );
            const orderId = orderResult.rows[0].id;

            // 2. Insert Order Items & Update Stock
            for (const item of items) {
                // Insert item
                await db.query(
                    `INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) 
                     VALUES ($1, $2, $3, $4)`,
                    [orderId, item.id, item.quantity, item.price]
                );

                // Update Stock
                const stockUpdate = await db.query(
                    `UPDATE products SET stock_quantity = stock_quantity - $1 
                     WHERE id = $2 AND stock_quantity >= $1 RETURNING name`,
                    [item.quantity, item.id]
                );

                if (stockUpdate.rowCount === 0) {
                    throw new Error(`Insufficient stock for product ID: ${item.id}`);
                }
            }

            // Commit Transaction
            await db.query('COMMIT');
            res.status(201).json({ success: true, message: 'Order created successfully', orderId });

        } catch (error) {
            await db.query('ROLLBACK');
            console.error('Order creation error:', error);
            res.status(500).json({ success: false, message: error.message || 'Failed to create order' });
        }
    },

    // Get all orders (for Admin)
    getAllOrders: async (req, res) => {
        try {
            const result = await db.query(
                `SELECT o.*, u.full_name, u.email 
                 FROM orders o 
                 JOIN users u ON o.user_id = u.id 
                 ORDER BY o.created_at DESC`
            );
            res.json({ success: true, orders: result.rows });
        } catch (error) {
            console.error('Fetch orders error:', error);
            res.status(500).json({ success: false, message: 'Failed to fetch orders' });
        }
    },

    // Get single order with items
    getOrderDetails: async (req, res) => {
        const { id } = req.params;
        try {
            const orderResult = await db.query(
                `SELECT o.*, u.full_name, u.email 
                 FROM orders o 
                 JOIN users u ON o.user_id = u.id 
                 WHERE o.id = $1`,
                [id]
            );

            if (orderResult.rowCount === 0) {
                return res.status(404).json({ success: false, message: 'Order not found' });
            }

            const itemsResult = await db.query(
                `SELECT oi.*, p.name, p.image_url 
                 FROM order_items oi 
                 JOIN products p ON oi.product_id = p.id 
                 WHERE oi.order_id = $1`,
                [id]
            );

            res.json({
                success: true,
                order: orderResult.rows[0],
                items: itemsResult.rows
            });
        } catch (error) {
            console.error('Fetch order details error:', error);
            res.status(500).json({ success: false, message: 'Failed to fetch order details' });
        }
    },

    // Get orders for a specific user
    getUserOrders: async (req, res) => {
        const { userId } = req.params;
        try {
            // Fetch orders
            const ordersResult = await db.query(
                `SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC`,
                [userId]
            );

            if (ordersResult.rowCount === 0) {
                return res.json({ success: true, orders: [] }); // Return empty array if no orders
            }

            const orders = ordersResult.rows;
            const orderIds = orders.map(o => o.id);

            // Fetch items for all these orders
            const itemsResult = await db.query(
                `SELECT oi.*, p.name, p.image_url 
                 FROM order_items oi 
                 JOIN products p ON oi.product_id = p.id 
                 WHERE oi.order_id = ANY($1::int[])`,
                [orderIds]
            );

            // Attach items to their respective orders
            const itemsByOrderId = itemsResult.rows.reduce((acc, item) => {
                if (!acc[item.order_id]) acc[item.order_id] = [];
                acc[item.order_id].push(item);
                return acc;
            }, {});

            const ordersWithItems = orders.map(order => ({
                ...order,
                items: itemsByOrderId[order.id] || []
            }));

            res.json({ success: true, orders: ordersWithItems });
        } catch (error) {
            console.error('Fetch user orders error:', error);
            res.status(500).json({ success: false, message: 'Failed to fetch user orders' });
        }
    },

    // Update order status
    updateStatus: async (req, res) => {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        try {
            const result = await db.query(
                'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
                [status, id]
            );

            if (result.rowCount === 0) {
                return res.status(404).json({ success: false, message: 'Order not found' });
            }

            res.json({ success: true, message: 'Order status updated', order: result.rows[0] });
        } catch (error) {
            console.error('Update status error:', error);
            res.status(500).json({ success: false, message: 'Failed to update order status' });
        }
    }
};

module.exports = { orderController };
