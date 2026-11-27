/**
 * App bootstrap — runs on server startup.
 * Ensures the SQLite database is initialised and seeded with the default
 * admin user and the initial product catalogue.
 */
const bcrypt = require('bcryptjs');
const { initializeDatabase, get, run, all } = require('./db');
const sampleProducts = require('../data/sampleProducts');

async function ensureAdmin() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shopease.local').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const admin = await get('SELECT id FROM users WHERE email = ?', [adminEmail]);
  if (admin) return;

  const hashedPassword = await bcrypt.hash(`${adminPassword}:${adminEmail}`, 10);
  await run(
    'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
    ['Store Admin', adminEmail, '9999999999', hashedPassword, 'admin', 'active']
  );
}

async function ensureDemoCustomer() {
  const email = 'demo@shopease.local';
  const existing = await get('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) return;
  const hashed = await bcrypt.hash('Demo@123', 10);
  await run(
    'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
    ['Demo User', email, '9876543210', hashed, 'user', 'active']
  );
}

async function ensureProducts() {
  const existing = await get('SELECT COUNT(*) as count FROM products');
  if (existing && existing.count > 0) return;

  for (const product of sampleProducts) {
    await run(
      `INSERT INTO products (
        name, brand, category, description, specifications, price, discountPrice,
        stock, images, rating, reviewsCount, isFeatured, isTrending, isLatest
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product.name, product.brand, product.category, product.description,
        JSON.stringify(product.specifications), product.price, product.discountPrice,
        product.stock, JSON.stringify(product.images), product.rating, product.reviewsCount,
        product.isFeatured, product.isTrending, product.isLatest
      ]
    );
  }
}

async function bootstrap() {
  await initializeDatabase();
  await ensureAdmin();
  await ensureDemoCustomer();
  await ensureProducts();
  const stats = await all('SELECT COUNT(*) as total FROM products');
  return { totalProducts: stats[0].total };
}

module.exports = bootstrap;
