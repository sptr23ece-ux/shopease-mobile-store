const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { all, get, run } = require('../config/db');
const { normalizeProduct, buildProductQuery, parseJson } = require('../utils/productHelpers');

const router = express.Router();

function ensureValidations(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new HttpError(400, errors.array().map((item) => item.msg).join(', ')));
  }
  return next();
}

function formatReview(row) {
  return {
    ...row,
    rating: Number(row.rating)
  };
}

async function recalculateProductRating(productId) {
  const summary = await get(
    'SELECT COUNT(*) as totalReviews, COALESCE(AVG(rating), 0) as averageRating FROM reviews WHERE productId = ?',
    [productId]
  );

  await run('UPDATE products SET rating = ?, reviewsCount = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [
    Number(Number(summary.averageRating || 0).toFixed(1)),
    summary.totalReviews,
    productId
  ]);
}

router.get('/suggestions', async (req, res, next) => {
  try {
    const q = req.query.q || '';
    const suggestions = await all(
      `SELECT id, name, brand, category, price, discountPrice, images
       FROM products
       WHERE name LIKE ? OR brand LIKE ? OR category LIKE ?
       ORDER BY rating DESC, reviewsCount DESC
       LIMIT 8`,
      [`%${q}%`, `%${q}%`, `%${q}%`]
    );
    res.json({ success: true, suggestions: suggestions.map(normalizeProduct) });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const query = buildProductQuery(req.query);
    const rows = await all(
      `SELECT * FROM products WHERE ${query.whereSql} ORDER BY ${query.orderBy} LIMIT ? OFFSET ?`,
      [...query.params, query.limit, query.offset]
    );
    const countRow = await get(`SELECT COUNT(*) as total FROM products WHERE ${query.whereSql}`, query.params);
    const products = rows.map(normalizeProduct);

    res.json({
      success: true,
      products,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: countRow.total,
        pages: Math.ceil(countRow.total / query.limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) {
      throw new HttpError(404, 'Product not found');
    }

    const reviews = await all(
      `SELECT reviews.*, users.name as userName
       FROM reviews
       JOIN users ON users.id = reviews.userId
       WHERE productId = ?
       ORDER BY createdAt DESC`,
      [req.params.id]
    );

    const related = await all(
      'SELECT * FROM products WHERE category = ? AND id != ? ORDER BY rating DESC LIMIT 6',
      [product.category, product.id]
    );

    res.json({
      success: true,
      product: normalizeProduct(product),
      reviews: reviews.map(formatReview),
      related: related.map(normalizeProduct)
    });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/:id/reviews',
  authenticate,
  [body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'), body('title').notEmpty().withMessage('Review title is required'), body('comment').notEmpty().withMessage('Review comment is required')],
  ensureValidations,
  async (req, res, next) => {
    try {
      const product = await get('SELECT id FROM products WHERE id = ?', [req.params.id]);
      if (!product) {
        throw new HttpError(404, 'Product not found');
      }

      const existing = await get('SELECT id FROM reviews WHERE userId = ? AND productId = ?', [req.user.id, req.params.id]);
      if (existing) {
        await run(
          'UPDATE reviews SET rating = ?, title = ?, comment = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
          [req.body.rating, req.body.title, req.body.comment, existing.id]
        );
      } else {
        await run(
          'INSERT INTO reviews (userId, productId, rating, title, comment) VALUES (?, ?, ?, ?, ?)',
          [req.user.id, req.params.id, req.body.rating, req.body.title, req.body.comment]
        );
      }

      await recalculateProductRating(req.params.id);
      const reviews = await all(
        `SELECT reviews.*, users.name as userName
         FROM reviews
         JOIN users ON users.id = reviews.userId
         WHERE productId = ?
         ORDER BY createdAt DESC`,
        [req.params.id]
      );

      res.status(201).json({ success: true, reviews: reviews.map(formatReview) });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;