const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { all, get, run } = require('../config/db');
const { normalizeProduct, calculatePricing } = require('../utils/productHelpers');

const router = express.Router();

function ensureValidations(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new HttpError(400, errors.array().map((item) => item.msg).join(', ')));
  }
  return next();
}

async function loadCart(userId) {
  const items = await all(
    `SELECT cart_items.id, cart_items.quantity, products.*
     FROM cart_items
     JOIN products ON products.id = cart_items.productId
     WHERE cart_items.userId = ?
     ORDER BY cart_items.updatedAt DESC`,
    [userId]
  );
  const normalized = items.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    product: normalizeProduct(item),
    unitPrice: item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price,
    lineTotal: (item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price) * item.quantity
  }));
  return {
    items: normalized,
    pricing: calculatePricing(normalized.map((item) => ({ ...item.product, quantity: item.quantity })))
  };
}

router.get('/', authenticate, async (req, res, next) => {
  try {
    const cart = await loadCart(req.user.id);
    res.json({ success: true, ...cart });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/items',
  authenticate,
  [body('productId').isInt({ min: 1 }).withMessage('Product is required'), body('quantity').optional().isInt({ min: 1, max: 20 }).withMessage('Quantity must be between 1 and 20')],
  ensureValidations,
  async (req, res, next) => {
    try {
      const { productId, quantity = 1 } = req.body;
      const product = await get('SELECT id, stock FROM products WHERE id = ?', [productId]);
      if (!product) {
        throw new HttpError(404, 'Product not found');
      }
      if (product.stock < Number(quantity)) {
        throw new HttpError(400, 'Insufficient stock');
      }

      const existing = await get('SELECT id, quantity FROM cart_items WHERE userId = ? AND productId = ?', [req.user.id, productId]);
      if (existing) {
        const nextQuantity = Math.min(existing.quantity + Number(quantity), product.stock);
        await run('UPDATE cart_items SET quantity = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [nextQuantity, existing.id]);
      } else {
        await run('INSERT INTO cart_items (userId, productId, quantity) VALUES (?, ?, ?)', [req.user.id, productId, quantity]);
      }

      const cart = await loadCart(req.user.id);
      res.status(201).json({ success: true, ...cart });
    } catch (error) {
      next(error);
    }
  }
);

router.patch('/items/:id', authenticate, async (req, res, next) => {
  try {
    const item = await get(
      `SELECT cart_items.id, cart_items.productId, cart_items.quantity, products.stock
       FROM cart_items
       JOIN products ON products.id = cart_items.productId
       WHERE cart_items.id = ? AND cart_items.userId = ?`,
      [req.params.id, req.user.id]
    );
    if (!item) {
      throw new HttpError(404, 'Cart item not found');
    }

    const quantity = Number(req.body.quantity || 1);
    if (quantity < 1) {
      throw new HttpError(400, 'Quantity must be at least 1');
    }
    if (quantity > item.stock) {
      throw new HttpError(400, 'Insufficient stock');
    }

    await run('UPDATE cart_items SET quantity = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [quantity, req.params.id]);
    const cart = await loadCart(req.user.id);
    res.json({ success: true, ...cart });
  } catch (error) {
    next(error);
  }
});

router.delete('/items/:id', authenticate, async (req, res, next) => {
  try {
    await run('DELETE FROM cart_items WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
    const cart = await loadCart(req.user.id);
    res.json({ success: true, ...cart });
  } catch (error) {
    next(error);
  }
});

router.delete('/clear', authenticate, async (req, res, next) => {
  try {
    await run('DELETE FROM cart_items WHERE userId = ?', [req.user.id]);
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;