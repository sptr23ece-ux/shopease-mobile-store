const express = require('express');
const path = require('path');

const router = express.Router();
const htmlRoot = path.join(process.cwd(), 'client', 'html');

function serve(fileName) {
  return (req, res) => res.sendFile(path.join(htmlRoot, fileName));
}

router.get('/', serve('index.html'));
router.get('/products', serve('products.html'));
router.get('/products.html', serve('products.html'));
router.get('/product', serve('product.html'));
router.get('/product.html', serve('product.html'));
router.get('/cart', serve('cart.html'));
router.get('/cart.html', serve('cart.html'));
router.get('/wishlist', serve('wishlist.html'));
router.get('/wishlist.html', serve('wishlist.html'));
router.get('/checkout', serve('checkout.html'));
router.get('/checkout.html', serve('checkout.html'));
router.get('/login', serve('login.html'));
router.get('/login.html', serve('login.html'));
router.get('/admin-login', serve('admin-login.html'));
router.get('/admin-login.html', serve('admin-login.html'));
router.get('/register', serve('register.html'));
router.get('/register.html', serve('register.html'));
router.get('/forgot-password', serve('forgot-password.html'));
router.get('/forgot-password.html', serve('forgot-password.html'));
router.get('/reset-password', serve('reset-password.html'));
router.get('/reset-password.html', serve('reset-password.html'));
router.get('/account', serve('account.html'));
router.get('/account.html', serve('account.html'));
router.get('/admin', serve('admin.html'));
router.get('/admin.html', serve('admin.html'));
router.get('/orders', serve('orders.html'));
router.get('/orders.html', serve('orders.html'));

module.exports = router;