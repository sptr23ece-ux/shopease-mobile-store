const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { run, get, all } = require('../config/db');
const { sendMail } = require('../services/email');

const router = express.Router();

function createToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'mobile-store-secret',
    { expiresIn: '7d' }
  );
}

function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || 'admin@mobilestore.com').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@123'
  };
}

function ensureValidations(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new HttpError(400, errors.array().map((item) => item.msg).join(', ')));
  }
  return next();
}

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('phone').matches(/^[6-9]\d{9}$/).withMessage('Valid phone number is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match')
  ],
  ensureValidations,
  async (req, res, next) => {
    try {
      const { name, email, phone, password } = req.body;
      const existing = await get('SELECT id FROM users WHERE email = ? OR phone = ?', [email, phone]);
      if (existing) {
        throw new HttpError(409, 'Email or phone already exists');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await run(
        'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, phone, hashedPassword, 'user', 'active']
      );
      const user = await get('SELECT id, name, email, phone, role, status FROM users WHERE id = ?', [result.lastID]);
      const token = createToken(user);

      res.status(201).json({ success: true, token, user });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/login',
  [body('email').isEmail().withMessage('Valid email is required').normalizeEmail(), body('password').notEmpty().withMessage('Password is required')],
  ensureValidations,
  async (req, res, next) => {
    try {
      const { email, password, rememberMe } = req.body;
      const user = await get('SELECT * FROM users WHERE email = ?', [email]);
      if (!user) {
        throw new HttpError(401, 'Invalid credentials');
      }

      if (user.status !== 'active') {
        throw new HttpError(403, 'Account is blocked');
      }

      if (user.role === 'admin') {
        throw new HttpError(403, 'Use the shopkeeper login page to sign in as admin');
      }

      const matches = await bcrypt.compare(password, user.password);
      if (!matches) {
        throw new HttpError(401, 'Invalid credentials');
      }

      const token = createToken(user);
      const payload = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, status: user.status };

      res.cookie('token', token, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000
      });

      res.json({ success: true, token, user: payload });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/admin-login',
  [body('email').isEmail().withMessage('Valid email is required').normalizeEmail(), body('password').notEmpty().withMessage('Password is required')],
  ensureValidations,
  async (req, res, next) => {
    try {
      const { email, password, rememberMe } = req.body;
      const adminCredentials = getAdminCredentials();

      if (email.trim().toLowerCase() !== adminCredentials.email || password !== adminCredentials.password) {
        throw new HttpError(401, 'Invalid shopkeeper credentials');
      }

      let admin = await get('SELECT * FROM users WHERE email = ?', [adminCredentials.email]);
      if (!admin) {
        const hashedPassword = await bcrypt.hash(`${adminCredentials.password}:${adminCredentials.email}`, 10);
        const result = await run(
          'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
          ['Store Admin', adminCredentials.email, '9999999999', hashedPassword, 'admin', 'active']
        );
        admin = await get('SELECT * FROM users WHERE id = ?', [result.lastID]);
      }

      const token = createToken(admin);
      const payload = { id: admin.id, name: admin.name, email: admin.email, phone: admin.phone, role: admin.role, status: admin.status };

      res.cookie('token', token, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000
      });

      res.json({ success: true, token, user: payload });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await get('SELECT id, name, email, phone, role, status FROM users WHERE id = ?', [req.user.id]);
    const addresses = await all('SELECT * FROM addresses WHERE userId = ? ORDER BY isDefault DESC, createdAt DESC', [req.user.id]);
    res.json({ success: true, user, addresses });
  } catch (error) {
    next(error);
  }
});

router.put(
  '/me',
  authenticate,
  [body('name').trim().notEmpty().withMessage('Name is required'), body('phone').matches(/^[6-9]\d{9}$/).withMessage('Valid phone number is required')],
  ensureValidations,
  async (req, res, next) => {
    try {
      const { name, phone } = req.body;
      await run('UPDATE users SET name = ?, phone = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [name, phone, req.user.id]);
      const user = await get('SELECT id, name, email, phone, role, status FROM users WHERE id = ?', [req.user.id]);
      res.json({ success: true, user });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/change-password',
  authenticate,
  [body('currentPassword').notEmpty().withMessage('Current password is required'), body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')],
  ensureValidations,
  async (req, res, next) => {
    try {
      const currentUser = await get('SELECT id, role, password FROM users WHERE id = ?', [req.user.id]);
      if (!currentUser) {
        throw new HttpError(404, 'User not found');
      }
      if (currentUser.role === 'admin') {
        throw new HttpError(403, 'Shopkeeper password cannot be changed');
      }

      const { currentPassword, newPassword } = req.body;
      const matches = await bcrypt.compare(currentPassword, currentUser.password);
      if (!matches) {
        throw new HttpError(400, 'Current password is incorrect');
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await run('UPDATE users SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [hashedPassword, req.user.id]);
      res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/forgot-password',
  [body('email').isEmail().withMessage('Valid email is required').normalizeEmail()],
  ensureValidations,
  async (req, res, next) => {
    try {
      const { email } = req.body;
      const user = await get('SELECT id, email, name FROM users WHERE email = ?', [email]);
      if (!user) {
        return res.json({ success: true, message: 'If the account exists, a reset link will be sent' });
      }

      const token = crypto.randomBytes(24).toString('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      await run('INSERT INTO password_resets (userId, token, expiresAt) VALUES (?, ?, ?)', [user.id, token, expiresAt]);
      const resetUrl = `${req.protocol}://${req.get('host')}/reset-password.html?token=${token}`;
      await sendMail({
        to: user.email,
        subject: 'Reset your Mobile Store password',
        text: `Hi ${user.name}, reset your password here: ${resetUrl}`,
        html: `<p>Hi ${user.name},</p><p>Reset your password using this link:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`
      });

      res.json({ success: true, message: 'If the account exists, a reset link will be sent' });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/reset-password',
  [body('token').notEmpty().withMessage('Token is required'), body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')],
  ensureValidations,
  async (req, res, next) => {
    try {
      const { token, password } = req.body;
      const resetRecord = await get('SELECT * FROM password_resets WHERE token = ?', [token]);
      if (!resetRecord || new Date(resetRecord.expiresAt).getTime() < Date.now()) {
        throw new HttpError(400, 'Reset token is invalid or expired');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await run('UPDATE users SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [hashedPassword, resetRecord.userId]);
      await run('DELETE FROM password_resets WHERE token = ?', [token]);

      res.json({ success: true, message: 'Password reset successfully' });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/addresses', authenticate, async (req, res, next) => {
  try {
    const addresses = await all('SELECT * FROM addresses WHERE userId = ? ORDER BY isDefault DESC, createdAt DESC', [req.user.id]);
    res.json({ success: true, addresses });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/addresses',
  authenticate,
  [
    body('fullName').notEmpty().withMessage('Full name is required'),
    body('phone').matches(/^[6-9]\d{9}$/).withMessage('Valid phone number is required'),
    body('address').notEmpty().withMessage('Address is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('state').notEmpty().withMessage('State is required'),
    body('pincode').matches(/^\d{6}$/).withMessage('Valid pincode is required')
  ],
  ensureValidations,
  async (req, res, next) => {
    try {
      const { label = 'Home', fullName, phone, address, city, state, pincode, isDefault = 0 } = req.body;
      if (Number(isDefault)) {
        await run('UPDATE addresses SET isDefault = 0 WHERE userId = ?', [req.user.id]);
      }

      const result = await run(
        'INSERT INTO addresses (userId, label, fullName, phone, address, city, state, pincode, isDefault) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [req.user.id, label, fullName, phone, address, city, state, pincode, Number(isDefault)]
      );
      const saved = await get('SELECT * FROM addresses WHERE id = ?', [result.lastID]);
      res.status(201).json({ success: true, address: saved });
    } catch (error) {
      next(error);
    }
  }
);

router.put('/addresses/:id', authenticate, async (req, res, next) => {
  try {
    const existing = await get('SELECT * FROM addresses WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
    if (!existing) {
      throw new HttpError(404, 'Address not found');
    }

    const { label = existing.label, fullName = existing.fullName, phone = existing.phone, address = existing.address, city = existing.city, state = existing.state, pincode = existing.pincode, isDefault = existing.isDefault } = req.body;
    if (Number(isDefault)) {
      await run('UPDATE addresses SET isDefault = 0 WHERE userId = ?', [req.user.id]);
    }

    await run(
      'UPDATE addresses SET label = ?, fullName = ?, phone = ?, address = ?, city = ?, state = ?, pincode = ?, isDefault = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ? AND userId = ?',
      [label, fullName, phone, address, city, state, pincode, Number(isDefault), req.params.id, req.user.id]
    );
    const saved = await get('SELECT * FROM addresses WHERE id = ?', [req.params.id]);
    res.json({ success: true, address: saved });
  } catch (error) {
    next(error);
  }
});

router.delete('/addresses/:id', authenticate, async (req, res, next) => {
  try {
    await run('DELETE FROM addresses WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
    res.json({ success: true, message: 'Address removed' });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', authenticate, (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;