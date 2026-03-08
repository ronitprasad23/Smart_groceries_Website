const db = require('./src/config/db');

const updates = [
    ['Organic Tomatoes', '/assets/OrganicTomatoes_img2.jpg'],
    ['Fresh Carrots', '/assets/freshcarrot_img2.jpg'],
    ['Red Apples', '/assets/redapples_img3.jpg'],
    ['Seedless Grapes', '/assets/seadlessgrapes_img2.jpg'],
    ['Brown Eggs (12pk)', '/assets/brown-eggs.jpg'],
    ['Sourdough Bread', '/assets/SourdoughBread_img2.jpg'],
    ['Whole Milk', '/assets/wholemile_img2.jpg']
];

async function runMigration() {
    console.log('Starting migration...');
    for (const [name, url] of updates) {
        try {
            const res = await db.query('UPDATE products SET image_url = $1 WHERE name = $2', [url, name]);
            console.log(`Updated "${name}" to "${url}" (Rows affected: ${res.rowCount})`);
        } catch (err) {
            console.error(`Failed to update "${name}":`, err.message);
        }
    }
    console.log('Migration finished.');
    process.exit(0);
}

runMigration();
