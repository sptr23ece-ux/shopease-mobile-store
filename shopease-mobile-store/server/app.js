require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const bootstrap = require('./config/bootstrap');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const wishlistRoutes = require('./routes/wishlist');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const webRoutes = require('./routes/web');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/client', express.static(path.join(process.cwd(), 'client')));
app.use('/css', express.static(path.join(process.cwd(), 'client', 'css')));
app.use('/js', express.static(path.join(process.cwd(), 'client', 'js')));
app.use(express.static(path.join(process.cwd(), 'client', 'html')));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Mobile Store API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/', webRoutes);

app.use(notFound);
app.use(errorHandler);

bootstrap()
  .then((summary) => {
    app.listen(port, () => {
      console.log(`Mobile Store running on http://localhost:${port}`);
      console.log(`Seeded products: ${summary.totalProducts}`);
    });
  })
  .catch((error) => {
    console.error('Failed to bootstrap application:', error);
    process.exit(1);
  });