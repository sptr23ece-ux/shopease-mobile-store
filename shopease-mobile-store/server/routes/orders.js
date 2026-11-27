const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { all, get, run } = require('../config/db');
const { calculatePricing, normalizeOrder } = require('../utils/productHelpers');
const { sendMail } = require('../services/email');

const router = express.Router();

function ensureValidations(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new HttpError(400, errors.array().map((item) => item.msg).join(', ')));
  }
  return next();
}

async function getCartItems(userId) {
  const items = await all(
    `SELECT cart_items.quantity, products.*
     FROM cart_items
     JOIN products ON products.id = cart_items.productId
     WHERE cart_items.userId = ?`,
    [userId]
  );

  return items.map((item) => ({
    productId: item.id,
    name: item.name,
    brand: item.brand,
    price: item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price,
    quantity: item.quantity,
    image: JSON.parse(item.images || '[]')[0] || null,
    stock: item.stock
  }));
}

router.get('/', authenticate, async (req, res, next) => {
  try {
    const orders = await all('SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC', [req.user.id]);
    const result = [];
    for (const order of orders) {
      const items = await all('SELECT * FROM order_items WHERE orderId = ? ORDER BY id ASC', [order.id]);
      result.push(normalizeOrder({ ...order, items: JSON.stringify(items) }));
    }
    res.json({ success: true, orders: result });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const order = await get('SELECT * FROM orders WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
    if (!order) {
      throw new HttpError(404, 'Order not found');
    }
    const items = await all('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
    res.json({ success: true, order: normalizeOrder({ ...order, items: JSON.stringify(items) }) });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  authenticate,
  [
    body('fullName').notEmpty().withMessage('Full name is required'),
    body('phone').matches(/^[6-9]\d{9}$/).withMessage('Valid phone number is required'),
    body('address').notEmpty().withMessage('Address is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('state').notEmpty().withMessage('State is required'),
    body('pincode').matches(/^\d{6}$/).withMessage('Valid pincode is required'),
    body('paymentMethod').isIn(['cod', 'razorpay']).withMessage('Select a valid payment method')
  ],
  ensureValidations,
  async (req, res, next) => {
    try {
      const cartItems = await getCartItems(req.user.id);
      if (!cartItems.length) {
        throw new HttpError(400, 'Cart is empty');
      }

      const products = await all(
        `SELECT cart_items.quantity, products.*
         FROM cart_items
         JOIN products ON products.id = cart_items.productId
         WHERE cart_items.userId = ?`,
        [req.user.id]
      );

      for (const item of products) {
        if (item.stock < item.quantity) {
          throw new HttpError(400, `${item.name} does not have enough stock`);
        }
      }

      const pricing = calculatePricing(products.map((item) => ({
        ...item,
        quantity: item.quantity
      })));
      const address = {
        fullName: req.body.fullName,
        phone: req.body.phone,
        address: req.body.address,
        city: req.body.city,
        state: req.body.state,
        pincode: req.body.pincode
      };

      await run('BEGIN TRANSACTION');
      try {
        const orderResult = await run(
          `INSERT INTO orders (userId, address, paymentMethod, paymentStatus, status, subtotal, taxAmount, deliveryCharge, totalAmount, razorpayOrderId)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            req.user.id,
            JSON.stringify(address),
            req.body.paymentMethod,
            req.body.paymentMethod === 'cod' ? 'pending' : 'pending',
            'pending',
            pricing.subtotal,
            pricing.taxAmount,
            pricing.deliveryCharge,
            pricing.totalAmount,
            req.body.razorpayOrderId || null
          ]
        );

        const orderId = orderResult.lastID;
        for (const item of products) {
          const price = item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price;
          const image = JSON.parse(item.images || '[]')[0] || null;
          await run(
            `INSERT INTO order_items (orderId, productId, name, brand, price, quantity, image) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [orderId, item.id, item.name, item.brand, price, item.quantity, image]
          );
          await run('UPDATE products SET stock = stock - ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [item.quantity, item.id]);
        }

        await run('DELETE FROM cart_items WHERE userId = ?', [req.user.id]);
        await run('COMMIT');

        const savedOrder = await get('SELECT * FROM orders WHERE id = ?', [orderId]);
        const savedItems = await all('SELECT * FROM order_items WHERE orderId = ?', [orderId]);

        await sendMail({
          to: req.user.email,
          subject: `Order confirmation #${orderId}`,
          text: `Your order #${orderId} has been placed successfully.`,
          html: `<p>Your order <strong>#${orderId}</strong> has been placed successfully.</p>`
        });

        res.status(201).json({ success: true, order: normalizeOrder({ ...savedOrder, items: JSON.stringify(savedItems) }) });
      } catch (transactionError) {
        await run('ROLLBACK');
        throw transactionError;
      }
    } catch (error) {
      next(error);
    }
  }
);

router.patch('/:id/cancel', authenticate, async (req, res, next) => {
  try {
    const order = await get('SELECT * FROM orders WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
    if (!order) {
      throw new HttpError(404, 'Order not found');
    }
    if (['delivered', 'cancelled'].includes(order.status)) {
      throw new HttpError(400, 'Order cannot be cancelled');
    }

    const items = await all('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
    await run('BEGIN TRANSACTION');
    try {
      for (const item of items) {
        await run('UPDATE products SET stock = stock + ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [item.quantity, item.productId]);
      }
      await run('UPDATE orders SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', ['cancelled', order.id]);
      await run('UPDATE order_items SET status = ? WHERE orderId = ?', ['cancelled', order.id]);
      await run('COMMIT');
      const updated = await get('SELECT * FROM orders WHERE id = ?', [order.id]);
      const updatedItems = await all('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
      res.json({ success: true, order: normalizeOrder({ ...updated, items: JSON.stringify(updatedItems) }) });
    } catch (error) {
      await run('ROLLBACK');
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;