/**
 * Database seeder for the ShopEase Mobile Store.
 * Creates the default admin, a demo customer, a rich product catalogue,
 * and a couple of sample orders so the dashboard has real data on first run.
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { initializeDatabase, get, run, all } = require('./config/db');
const sampleProducts = require('./data/sampleProducts');

async function ensureAdmin() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shopease.local').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const admin = await get('SELECT id FROM users WHERE email = ?', [adminEmail]);
  if (admin) return admin.id;

  const hashedPassword = await bcrypt.hash(`${adminPassword}:${adminEmail}`, 10);
  const result = await run(
    'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
    ['Store Admin', adminEmail, '9999999999', hashedPassword, 'admin', 'active']
  );
  return result.lastID;
}

async function ensureDemoCustomer() {
  const email = 'demo@shopease.local';
  const existing = await get('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) return existing.id;
  const hashed = await bcrypt.hash('Demo@123', 10);
  const res = await run(
    'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
    ['Demo User', email, '9876543210', hashed, 'user', 'active']
  );
  // add a default address
  await run(
    `INSERT INTO addresses (userId, label, fullName, phone, address, city, state, pincode, isDefault)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [res.lastID, 'Home', 'Demo User', '9876543210', '221B Baker Street', 'New Delhi', 'Delhi', '110001', 1]
  );
  return res.lastID;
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

async function ensureDemoOrders(userId) {
  const existing = await get('SELECT COUNT(*) as count FROM orders WHERE userId = ?', [userId]);
  if (existing && existing.count > 0) return;

  // Pick first two products
  const p1 = await get('SELECT * FROM products ORDER BY id LIMIT 1');
  const p2 = await get('SELECT * FROM products ORDER BY id LIMIT 1 OFFSET 1');
  if (!p1) return;

  const address = { fullName: 'Demo User', phone: '9876543210', address: '221B Baker Street', city: 'New Delhi', state: 'Delhi', pincode: '110001' };
  const items = [{ p: p1, qty: 1 }, { p: p2, qty: 1 }];
  const subtotal = items.reduce((s, it) => s + (it.p.discountPrice || it.p.price) * it.qty, 0);
  const tax = Math.round(subtotal * 0.18);
  const delivery = subtotal >= 999 ? 0 : 99;
  const total = subtotal + tax + delivery;

  const orderRes = await run(
    `INSERT INTO orders (userId, address, paymentMethod, paymentStatus, status, subtotal, taxAmount, deliveryCharge, totalAmount)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, JSON.stringify(address), 'cod', 'pending', 'delivered', subtotal, tax, delivery, total]
  );
  for (const it of items) {
    if (!it.p) continue;
    const price = it.p.discountPrice || it.p.price;
    const image = JSON.parse(it.p.images || '[]')[0] || null;
    await run(
      `INSERT INTO order_items (orderId, productId, name, brand, price, quantity, image, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderRes.lastID, it.p.id, it.p.name, it.p.brand, price, it.qty, image, 'delivered']
    );
  }
}

async function seed() {
  await initializeDatabase();
  await ensureAdmin();
  const demoUserId = await ensureDemoCustomer();
  await ensureProducts();
  await ensureDemoOrders(demoUserId);
  const stats = await all('SELECT COUNT(*) as total FROM products');
  console.log(`✓ Database ready. ${stats[0].total} products seeded.`);
}

if (require.main === module) {
  seed().catch((error) => { console.error('Seeding failed:', error); process.exit(1); });
}

module.exports = seed;
