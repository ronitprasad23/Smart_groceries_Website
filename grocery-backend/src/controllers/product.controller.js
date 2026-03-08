const db = require('../config/db');

const getAllProducts = async (req, res) => {
    try {
        const {
            category,
            minPrice,
            maxPrice,
            minRating,
            search,
            sortBy,
            page = 1,
            limit = 8
        } = req.query;

        let query = `
            SELECT p.*, c.name as category_name, COUNT(*) OVER() as total_count
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.is_active = TRUE
        `;
        const values = [];
        let paramIndex = 1;

        if (category) {
            query += ` AND c.name = $${paramIndex++}`;
            values.push(category);
        }

        if (minPrice) {
            query += ` AND p.price >= $${paramIndex++}`;
            values.push(parseFloat(minPrice));
        }

        if (maxPrice) {
            query += ` AND p.price <= $${paramIndex++}`;
            values.push(parseFloat(maxPrice));
        }

        if (minRating) {
            query += ` AND p.rating >= $${paramIndex++}`;
            values.push(parseFloat(minRating));
        }

        if (search) {
            query += ` AND p.name ILIKE $${paramIndex++}`;
            values.push(`%${search}%`);
        }

        // Sorting
        switch (sortBy) {
            case 'price_low':
                query += ` ORDER BY p.price ASC`;
                break;
            case 'price_high':
                query += ` ORDER BY p.price DESC`;
                break;
            case 'popularity':
                query += ` ORDER BY p.rating DESC`;
                break;
            case 'newest':
            default:
                query += ` ORDER BY p.created_at DESC`;
                break;
        }

        // Pagination
        const offset = (parseInt(page) - 1) * parseInt(limit);
        query += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
        values.push(parseInt(limit), offset);

        const result = await db.query(query, values);

        const totalCount = result.rows.length > 0 ? parseInt(result.rows[0].total_count) : 0;

        res.json({
            success: true,
            products: result.rows,
            pagination: {
                total: totalCount,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(totalCount / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch products' });
    }
};

const getAllCategories = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM categories ORDER BY name ASC');
        res.json({ success: true, categories: result.rows });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch categories' });
    }
};

const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        // Fetch the main product details
        const productQuery = `
            SELECT p.*, c.name as category_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.id = $1 AND p.is_active = TRUE
        `;
        const productResult = await db.query(productQuery, [id]);

        if (productResult.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const product = productResult.rows[0];

        // Fetch related products (same category, excluding current product)
        const relatedQuery = `
            SELECT p.*, c.name as category_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.category_id = $1 AND p.id != $2 AND p.is_active = TRUE
            ORDER BY RANDOM()
            LIMIT 4
        `;
        const relatedResult = await db.query(relatedQuery, [product.category_id, id]);

        res.json({
            success: true,
            product: product,
            relatedProducts: relatedResult.rows
        });

    } catch (error) {
        console.error('Error fetching product by ID:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch product details' });
    }
};

const createProduct = async (req, res) => {
    try {
        const { name, description, price, stock_quantity, image_url, category_name } = req.body;

        // 1. Resolve category_id (create if not exists)
        let categoryId;
        const catResult = await db.query('SELECT id FROM categories WHERE name = $1', [category_name]);

        if (catResult.rows.length > 0) {
            categoryId = catResult.rows[0].id;
        } else {
            const newCat = await db.query('INSERT INTO categories (name) VALUES ($1) RETURNING id', [category_name]);
            categoryId = newCat.rows[0].id;
        }

        // 2. Insert product
        const productQuery = `
            INSERT INTO products (name, description, price, stock_quantity, image_url, category_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
        const result = await db.query(productQuery, [name, description, price, stock_quantity, image_url, categoryId]);

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product: result.rows[0]
        });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ success: false, message: 'Failed to create product' });
    }
};

const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, stock_quantity, image_url, category_name, is_active } = req.body;

        // 1. Resolve category_id if name provided
        let categoryId = null;
        if (category_name) {
            const catResult = await db.query('SELECT id FROM categories WHERE name = $1', [category_name]);
            if (catResult.rows.length > 0) {
                categoryId = catResult.rows[0].id;
            } else {
                const newCat = await db.query('INSERT INTO categories (name) VALUES ($1) RETURNING id', [category_name]);
                categoryId = newCat.rows[0].id;
            }
        }

        // 2. Build update query
        let query = 'UPDATE products SET updated_at = CURRENT_TIMESTAMP';
        const values = [];
        let paramIndex = 1;

        if (name) { query += `, name = $${paramIndex++}`; values.push(name); }
        if (description !== undefined) { query += `, description = $${paramIndex++}`; values.push(description); }
        if (price !== undefined) { query += `, price = $${paramIndex++}`; values.push(price); }
        if (stock_quantity !== undefined) { query += `, stock_quantity = $${paramIndex++}`; values.push(stock_quantity); }
        if (image_url !== undefined) { query += `, image_url = $${paramIndex++}`; values.push(image_url); }
        if (categoryId) { query += `, category_id = $${paramIndex++}`; values.push(categoryId); }
        if (is_active !== undefined) { query += `, is_active = $${paramIndex++}`; values.push(is_active); }

        query += ` WHERE id = $${paramIndex} RETURNING *`;
        values.push(id);

        const result = await db.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.json({
            success: true,
            message: 'Product updated successfully',
            product: result.rows[0]
        });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ success: false, message: 'Failed to update product' });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ success: false, message: 'Failed to delete product' });
    }
};

const createCategory = async (req, res) => {
    try {
        const { name, description, image } = req.body;
        const result = await db.query(
            'INSERT INTO categories (name, description, image) VALUES ($1, $2, $3) RETURNING *',
            [name, description, image]
        );
        res.status(201).json({ success: true, category: result.rows[0], message: 'Category created' });
    } catch (error) {
        console.error('Error creating category:', error);
        res.status(500).json({ success: false, message: 'Failed to create category' });
    }
};

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, image } = req.body;
        const result = await db.query(
            'UPDATE categories SET name = $1, description = $2, image = $3 WHERE id = $4 RETURNING *',
            [name, description, image, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }
        res.json({ success: true, category: result.rows[0], message: 'Category updated' });
    } catch (error) {
        console.error('Error updating category:', error);
        res.status(500).json({ success: false, message: 'Failed to update category' });
    }
};

const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const checkResult = await db.query('SELECT id FROM products WHERE category_id = $1 LIMIT 1', [id]);
        if (checkResult.rows.length > 0) {
            return res.status(400).json({ success: false, message: 'Cannot delete category with associated products. Reassign or delete the products first.' });
        }
        const result = await db.query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }
        res.json({ success: true, message: 'Category deleted successfully' });
    } catch (error) {
        console.error('Error deleting category:', error);
        res.status(500).json({ success: false, message: 'Failed to delete category' });
    }
};

module.exports = {
    getAllProducts,
    getAllCategories,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    createCategory,
    updateCategory,
    deleteCategory
};
