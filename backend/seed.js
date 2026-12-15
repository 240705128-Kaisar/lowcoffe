require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

(async () => {
  const hash = await bcrypt.hash('admin123', 10);
  await db.query(
    `INSERT IGNORE INTO users (name, email, password, role)
     VALUES ('Admin Low Coffe', 'admin@lowcoffe.com', ?, 'admin')`, [hash]);

  const menu = [
    ['Senja', 'kopi', 18000], ['Latte', 'kopi', 17000],
    ['Sanger', 'kopi', 18000], ['Americano', 'kopi', 18000],
    ['Mojito', 'non-kopi', 18000], ['French Fries', 'makanan', 18000],
  ];
  for (const [n, c, p] of menu)
    await db.query('INSERT INTO menu_items (name, category, price) VALUES (?,?,?)', [n, c, p]);

  console.log('Seed selesai. Admin: admin@lowcoffe.com / admin123');
  process.exit();
})();
