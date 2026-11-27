const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');
const HttpError = require('../utils/httpError');
const { all, get, run } = require('../config/db');
const { normalizeProduct, parseJson } = require('../utils/productHelpers');

const router = express.Router();

router.use(authenticate, authorizeRoles('admin'));

function ensureValidations(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new HttpError(400, errors.array().map((item) => item.msg).join(', ')));
  }
  return next();
}

function getImages(req) {
  const uploaded = (req.files || []).map((file) => `/uploads/${file.filename}`);
  if (uploaded.length) {
    return uploaded;
  }
  if (typeof req.body.images === 'string' && req.body.images.trim()) {
    try {
      const parsed = JSON.parse(req.body.images);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (error) {
      return req.body.images
        .split(/[\n,]/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return parseJson(req.body.images, []);
}

async function loadAdminOrder(orderId) {
  const order = await get('SELECT * FROM orders WHERE id = ?', [orderId]);
  if (!order) {
    return null;
  }
  const items = await all('SELECT * FROM order_items WHERE orderId = ?', [orderId]);
  return { ...order, items };
}

router.get('/stats', async (req, res, next) => {
  try {
    const [users, products, orders, revenue] = await Promise.all([
      get('SELECT COUNT(*) as total FROM users'),
      get('SELECT COUNT(*) as total FROM products'),
      get('SELECT COUNT(*) as total FROM orders'),
      get("SELECT COALESCE(SUM(totalAmount), 0) as total FROM orders WHERE status != 'cancelled'")
    ]);

    const bestSelling = await all(
      `SELECT products.id, products.name, products.brand, SUM(order_items.quantity) as sold
       FROM order_items
       JOIN products ON products.id = order_items.productId
       GROUP BY products.id
       ORDER BY sold DESC
       LIMIT 5`
    );

    const monthlySales = await all(
      `SELECT strftime('%Y-%m', createdAt) as month, COALESCE(SUM(totalAmount), 0) as total
       FROM orders
       GROUP BY month
       ORDER BY month DESC
       LIMIT 12`
    );

    const productSales = await all(
      `SELECT products.name, COALESCE(SUM(order_items.quantity), 0) as sold
       FROM order_items
       JOIN products ON products.id = order_items.productId
       GROUP BY products.id
       ORDER BY sold DESC
       LIMIT 10`
    );

    res.json({
      success: true,
      stats: {
        totalUsers: users.total,
        totalProducts: products.total,
        totalOrders: orders.total,
        revenue: revenue.total,
        bestSelling,
        monthlySales,
        productSales
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const users = await all('SELECT id, name, email, phone, role, status, createdAt FROM users ORDER BY createdAt DESC');
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
});

router.patch('/users/:id/block', async (req, res, next) => {
  try {
    const user = await get('SELECT id, status FROM users WHERE id = ?', [req.params.id]);
    if (!user) {
      throw new HttpError(404, 'User not found');
    }
    const nextStatus = user.status === 'blocked' ? 'active' : 'blocked';
    await run('UPDATE users SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [nextStatus, req.params.id]);
    res.json({ success: true, status: nextStatus });
  } catch (error) {
    next(error);
  }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    await run('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
});

router.get('/products', async (req, res, next) => {
  try {
    const rows = await all('SELECT * FROM products ORDER BY createdAt DESC');
    res.json({ success: true, products: rows.map(normalizeProduct) });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/products',
  upload.array('images', 6),
  [
    body('name').notEmpty().withMessage('Product name is required'),
    body('brand').notEmpty().withMessage('Brand is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('price').isFloat({ min: 1 }).withMessage('Valid price is required'),
    body('stock').isInt({ min: 0 }).withMessage('Valid stock quantity is required')
  ],
  ensureValidations,
  async (req, res, next) => {
    try {
      const images = getImages(req);
      const specifications = parseJson(req.body.specifications, req.body.specifications || {});
      const result = await run(
        `INSERT INTO products (
          name, brand, category, description, specifications, price, discountPrice,
          stock, images, rating, reviewsCount, isFeatured, isTrending, isLatest
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.body.name,
          req.body.brand,
          req.body.category,
          req.body.description,
          JSON.stringify(specifications),
          Number(req.body.price),
          req.body.discountPrice ? Number(req.body.discountPrice) : null,
          Number(req.body.stock),
          JSON.stringify(images),
          req.body.rating ? Number(req.body.rating) : 0,
          req.body.reviewsCount ? Number(req.body.reviewsCount) : 0,
          Number(req.body.isFeatured || 0),
          Number(req.body.isTrending || 0),
          Number(req.body.isLatest || 0)
        ]
      );
      const product = await get('SELECT * FROM products WHERE id = ?', [result.lastID]);
      res.status(201).json({ success: true, product: normalizeProduct(product) });
    } catch (error) {
      next(error);
    }
  }
);

router.put('/products/:id', upload.array('images', 6), async (req, res, next) => {
  try {
    const existing = await get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!existing) {
      throw new HttpError(404, 'Product not found');
    }

    const images = getImages(req);
    const specifications = req.body.specifications ? parseJson(req.body.specifications, {}) : parseJson(existing.specifications, {});

    await run(
      `UPDATE products SET
        name = ?, brand = ?, category = ?, description = ?, specifications = ?, price = ?, discountPrice = ?,
        stock = ?, images = ?, rating = ?, reviewsCount = ?, isFeatured = ?, isTrending = ?, isLatest = ?,
        updatedAt = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        req.body.name || existing.name,
        req.body.brand || existing.brand,
        req.body.category || existing.category,
        req.body.description || existing.description,
        JSON.stringify(specifications),
        req.body.price ? Number(req.body.price) : existing.price,
        req.body.discountPrice ? Number(req.body.discountPrice) : existing.discountPrice,
        req.body.stock ? Number(req.body.stock) : existing.stock,
        images.length ? JSON.stringify(images) : existing.images,
        req.body.rating ? Number(req.body.rating) : existing.rating,
        req.body.reviewsCount ? Number(req.body.reviewsCount) : existing.reviewsCount,
        Number(req.body.isFeatured ?? existing.isFeatured),
        Number(req.body.isTrending ?? existing.isTrending),
        Number(req.body.isLatest ?? existing.isLatest),
        req.params.id
      ]
    );
    const product = await get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true, product: normalizeProduct(product) });
  } catch (error) {
    next(error);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    await run('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
});

router.get('/orders', async (req, res, next) => {
  try {
    const orders = await all(`SELECT orders.*, users.name as userName, users.email as userEmail
      FROM orders LEFT JOIN users ON users.id = orders.userId
      ORDER BY orders.createdAt DESC`);
    const enriched = [];
    for (const order of orders) {
      const items = await all('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
      enriched.push({ ...order, items });
    }
    res.json({ success: true, orders: enriched });
  } catch (error) {
    next(error);
  }
});

router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const allowed = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(req.body.status)) {
      throw new HttpError(400, 'Invalid order status');
    }
    const order = await loadAdminOrder(req.params.id);
    if (!order) {
      throw new HttpError(404, 'Order not found');
    }
    await run('UPDATE orders SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [req.body.status, req.params.id]);
    await run('UPDATE order_items SET status = ? WHERE orderId = ?', [req.body.status, req.params.id]);
    const updated = await loadAdminOrder(req.params.id);
    res.json({ success: true, order: updated });
  } catch (error) {
    next(error);
  }
});

router.get('/orders/:id/invoice', async (req, res, next) => {
  try {
    const order = await loadAdminOrder(req.params.id);
    if (!order) {
      throw new HttpError(404, 'Order not found');
    }
    res.json({ success: true, invoice: order });
  } catch (error) {
    next(error);
  }
});

module.exports = router;