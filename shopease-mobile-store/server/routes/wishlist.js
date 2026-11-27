const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { all, get, run } = require('../config/db');
const { normalizeProduct } = require('../utils/productHelpers');

const router = express.Router();

function ensureValidations(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new HttpError(400, errors.array().map((item) => item.msg).join(', ')));
  }
  return next();
}

async function loadWishlist(userId) {
  const items = await all(
    `SELECT wishlist_items.id, products.*
     FROM wishlist_items
     JOIN products ON products.id = wishlist_items.productId
     WHERE wishlist_items.userId = ?
     ORDER BY wishlist_items.createdAt DESC`,
    [userId]
  );

  return items.map((item) => ({
    id: item.id,
    product: normalizeProduct(item)
  }));
}

router.get('/', authenticate, async (req, res, next) => {
  try {
    const wishlist = await loadWishlist(req.user.id);
    res.json({ success: true, items: wishlist });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/items',
  authenticate,
  [body('productId').isInt({ min: 1 }).withMessage('Product is required')],
  ensureValidations,
  async (req, res, next) => {
    try {
      const product = await get('SELECT id FROM products WHERE id = ?', [req.body.productId]);
      if (!product) {
        throw new HttpError(404, 'Product not found');
      }

      await run('INSERT OR IGNORE INTO wishlist_items (userId, productId) VALUES (?, ?)', [req.user.id, req.body.productId]);
      const wishlist = await loadWishlist(req.user.id);
      res.status(201).json({ success: true, items: wishlist });
    } catch (error) {
      next(error);
    }
  }
);

router.delete('/items/:id', authenticate, async (req, res, next) => {
  try {
    await run('DELETE FROM wishlist_items WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
    const wishlist = await loadWishlist(req.user.id);
    res.json({ success: true, items: wishlist });
  } catch (error) {
    next(error);
  }
});

router.post('/items/:id/move-to-cart', authenticate, async (req, res, next) => {
  try {
    const item = await get('SELECT * FROM wishlist_items WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
    if (!item) {
      throw new HttpError(404, 'Wishlist item not found');
    }

    await run('INSERT INTO cart_items (userId, productId, quantity) VALUES (?, ?, 1) ON CONFLICT(userId, productId) DO UPDATE SET quantity = quantity + 1', [req.user.id, item.productId]);
    await run('DELETE FROM wishlist_items WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
    const wishlist = await loadWishlist(req.user.id);
    res.json({ success: true, items: wishlist });
  } catch (error) {
    next(error);
  }
});

module.exports = router;