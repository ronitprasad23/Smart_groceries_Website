const db = require('./src/config/db');

const categories = [
    { name: 'Fresh Vegetables', description: 'Organic and fresh from the farm' },
    { name: 'Nutritious Fruits', description: 'Sweet and healthy seasonal fruits' },
    { name: 'Dairy & Eggs', description: 'Milk, cheese, butter, and more' },
    { name: 'Bakery & Bread', description: 'Freshly baked breads and pastries' }
];

const products = [
    { name: 'Organic Tomatoes', price: 2.99, stock: 100, category: 'Fresh Vegetables', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80' },
    { name: 'Fresh Carrots', price: 1.49, stock: 150, category: 'Fresh Vegetables', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=800&q=80' },
    { name: 'Red Apples', price: 3.99, stock: 80, category: 'Nutritious Fruits', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80' },
    { name: 'Seedless Grapes', price: 5.49, stock: 60, category: 'Nutritious Fruits', image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=800&q=80' },
    { name: 'Whole Milk', price: 1.99, stock: 40, category: 'Dairy & Eggs', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80' },
    { name: 'Brown Eggs (12pk)', price: 4.29, stock: 50, category: 'Dairy & Eggs', image: 'https://images.unsplash.com/photo-1506976785307-8732e854ad02?auto=format&fit=crop&w=800&q=80' },
    { name: 'Sourdough Bread', price: 5.99, stock: 25, category: 'Bakery & Bread', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80' }
];

async function seed() {
    try {
        console.log('Cleaning up old products...');
        await db.query('DELETE FROM products');

        console.log('Seeding categories...');
        for (const cat of categories) {
            await db.query(
                'INSERT INTO categories (name, description) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING',
                [cat.name, cat.description]
            );
        }

        console.log('Seeding products...');
        for (const prod of products) {
            // Get category id
            const catResult = await db.query('SELECT id FROM categories WHERE name = $1', [prod.category]);
            const catId = catResult.rows[0].id;

            await db.query(
                'INSERT INTO products (name, price, stock_quantity, image_url, category_id) VALUES ($1, $2, $3, $4, $5)',
                [prod.name, prod.price, prod.stock, prod.image, catId]
            );
        }

        console.log('Seeding completed successfully!');
    } catch (error) {
        console.error('Error seeding data:', error);
    } finally {
        process.exit(0);
    }
}

seed();
