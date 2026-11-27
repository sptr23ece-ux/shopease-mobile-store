# 🛒 ShopEase — Premium Mobile Store E-Commerce

> A modern, professional, responsive full-stack e-commerce web application built with **Node.js, Express, SQLite, and Bootstrap 5**. Designed to be beginner-friendly and perfect for **college / final-year projects**.

![Stack](https://img.shields.io/badge/stack-Node.js%20%7C%20Express%20%7C%20SQLite%20%7C%20Bootstrap%205-orange)
![License](https://img.shields.io/badge/license-ISC-blue)

---

## ✨ Highlights

- **Premium storefront UI** — inspired by Amazon, Flipkart, Apple, Myntra & Nike
- **Fully responsive** — Desktop / Laptop / Tablet / Mobile
- **JWT-based Authentication** with secure password hashing (bcrypt)
- **Dedicated Customer & Shopkeeper (Admin) portals**
- **15+ preloaded products** across smartphones and accessories
- **Search + Filter + Sort + Category browsing**
- **Wishlist, Cart, Buy Now, Checkout, Order Tracking, Cancel**
- **Ratings & Reviews** on product pages
- **Address Book, Profile & Change Password**
- **Admin Dashboard** — Stats, Products CRUD, Orders, Users
- **Zero external setup** — SQLite auto-creates & auto-seeds on first run

---

## 🛠 Tech Stack

| Layer         | Technology                            |
| ------------- | ------------------------------------- |
| Frontend      | HTML5 + Bootstrap 5 + Vanilla JS + Bootstrap Icons |
| Backend       | Node.js + Express 4                   |
| Database      | SQLite (file-based, zero-config)      |
| Auth          | JWT + bcrypt + HTTP-only cookies      |
| Security      | Helmet, CORS, express-validator       |

---

## 🚀 Getting Started (Local)

### 1. Open in VS Code
Extract the ZIP file. Open the extracted folder in **VS Code**.

### 2. Open Terminal
Inside VS Code, open the integrated terminal (`Ctrl + \``).

### 3. Install Dependencies
```bash
npm install
```

### 4. Run the App
```bash
npm start
```
Or, using nodemon during development:
```bash
npm run dev
```

### 5. Open in Browser
```
http://localhost:3000
```

That's it! 🎉 The database file (`data/shopease.sqlite`) is created automatically on first run and seeded with **15+ products, an admin, and a demo customer**.

---

## 🔑 Default Login Credentials

### 👑 Admin (Shopkeeper)
| Field    | Value                       |
| -------- | --------------------------- |
| URL      | `/admin-login.html`         |
| Email    | `admin@shopease.local`      |
| Password | `Admin@123`                 |

### 👤 Demo Customer
| Field    | Value                       |
| -------- | --------------------------- |
| URL      | `/login.html`               |
| Email    | `demo@shopease.local`       |
| Password | `Demo@123`                  |

You can also register a fresh account from the **Register** page.

---

## 📁 Project Structure

```
shopease-mobile-store/
├── client/                    # Frontend (HTML + CSS + JS)
│   ├── html/                  # All page templates
│   │   ├── index.html         # Home
│   │   ├── products.html      # Product listing with filters
│   │   ├── product.html       # Product detail + reviews
│   │   ├── cart.html          # Shopping cart
│   │   ├── wishlist.html      # Wishlist
│   │   ├── checkout.html      # Checkout
│   │   ├── orders.html        # My orders with tracking
│   │   ├── account.html       # Profile & addresses
│   │   ├── admin.html         # Admin dashboard
│   │   ├── login.html / register.html / admin-login.html
│   │   └── forgot-password.html / reset-password.html
│   ├── css/styles.css         # Modern light-theme stylesheet
│   └── js/app.js              # Frontend controller (SPA-like)
│
├── server/                    # Backend (Node.js + Express)
│   ├── app.js                 # Express app entry
│   ├── seed.js                # Manual seeder (npm run seed)
│   ├── config/
│   │   ├── db.js              # SQLite connection + helpers
│   │   ├── schema.js          # DB schema (tables & FKs)
│   │   └── bootstrap.js       # Auto-init & seed on startup
│   ├── routes/
│   │   ├── auth.js            # Register, login, admin-login, reset
│   │   ├── products.js        # Product listing, detail, reviews
│   │   ├── cart.js            # Cart CRUD
│   │   ├── wishlist.js        # Wishlist CRUD
│   │   ├── orders.js          # Place, list, cancel orders
│   │   ├── admin.js           # Admin: stats, users, products, orders
│   │   └── web.js             # Static HTML routing
│   ├── middleware/            # auth, errorHandler, upload
│   ├── services/email.js      # Nodemailer wrapper (optional)
│   ├── utils/                 # httpError, productHelpers
│   └── data/sampleProducts.js # Seed data
│
├── data/                      # SQLite DB file lives here
├── uploads/                   # Uploaded product images (admin)
├── .env / .env.example        # Environment config
├── package.json
└── README.md
```

---

## 🌐 Key Pages

| Page                | URL                          | Description                                    |
| ------------------- | ---------------------------- | ---------------------------------------------- |
| Home                | `/`                          | Hero + featured / trending / latest sections   |
| Products            | `/products.html`             | Grid + filters (category, brand, price, sort)  |
| Product Detail      | `/product.html?id=1`         | Gallery, specs, reviews, related               |
| Cart                | `/cart.html`                 | Quantity, remove, live totals                  |
| Wishlist            | `/wishlist.html`             | Save for later                                 |
| Checkout            | `/checkout.html`             | Address + Payment (COD / Card demo)            |
| Orders              | `/orders.html`               | Order tracker, cancel, history                 |
| Account             | `/account.html`              | Profile, password, addresses                   |
| Admin Dashboard     | `/admin.html`                | Stats, product CRUD, orders, users             |

---

## 🔒 Security Features

- **Password hashing** with bcrypt (10 salt rounds)
- **JWT** tokens with configurable secret & 30-day / 7-day expiry
- **HTTP-only cookies** for token storage
- **Helmet** for secure HTTP headers
- **express-validator** input validation on every route
- **SQL parameterisation** (safe from SQL injection)
- **Role-based access** control (`user` vs `admin`)

---

## 🎨 UI/UX Design

- Premium **light theme** with orange (#ff6a13) + navy (#232f3e) palette
- **Rounded cards**, elevated shadows, smooth hover animations
- **Sticky header** with search, cart, wishlist, account
- **Category strip** for quick navigation
- **Skeleton loaders** and toasts for polished feedback
- **Bootstrap Icons** for a consistent icon set
- Fonts: **Plus Jakarta Sans** (body) + **Sora** (display headings)

---

## 🧪 API Endpoints (REST)

All endpoints are under `/api`.

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/admin-login`
- `GET  /api/auth/me`
- `PUT  /api/auth/me`
- `POST /api/auth/change-password`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `POST /api/auth/logout`
- `POST /api/auth/addresses`

### Products
- `GET  /api/products`  (filters: `q`, `category`, `brand`, `minPrice`, `maxPrice`, `sort`, `featured`, `trending`, `latest`)
- `GET  /api/products/suggestions?q=`
- `GET  /api/products/:id`
- `POST /api/products/:id/reviews`

### Cart / Wishlist / Orders
- `GET|POST|PATCH|DELETE /api/cart[/items[/:id]]`
- `GET|POST|DELETE /api/wishlist[/items[/:id]]`
- `POST /api/wishlist/items/:id/move-to-cart`
- `GET|POST /api/orders`
- `GET  /api/orders/:id`
- `PATCH /api/orders/:id/cancel`

### Admin (role required)
- `GET  /api/admin/stats`
- `GET|PATCH|DELETE /api/admin/users[/:id[/block]]`
- `GET|POST|PUT|DELETE /api/admin/products[/:id]`
- `GET  /api/admin/orders`
- `PATCH /api/admin/orders/:id/status`

---

## ⚙️ Configuration (`.env`)

```env
PORT=3000
JWT_SECRET=shopease-super-secret-change-in-production
ADMIN_EMAIL=admin@shopease.local
ADMIN_PASSWORD=Admin@123
DATABASE_FILE=./data/shopease.sqlite

# Optional SMTP (leave empty to disable email sending)
EMAIL_HOST=
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=ShopEase <no-reply@shopease.local>
```

---

## 🗄 Reset the Database

Delete the SQLite file to start fresh:
```bash
# Windows
del data\shopease.sqlite
# macOS / Linux
rm data/shopease.sqlite
```
Restart the server (`npm start`) — it will auto re-create and re-seed everything.

You can also re-seed manually at any time:
```bash
npm run seed
```

---

## 🚧 Troubleshooting

**Port 3000 already in use?**
Change `PORT` in `.env` to `4000` (or any free port) and restart.

**`sqlite3` install error on Windows?**
Ensure you have **Node.js 16+** installed. Delete `node_modules` and `package-lock.json`, then run `npm install` again.

**Admin login fails?**
Double-check email is `admin@shopease.local` (all lowercase) and password is `Admin@123`.

---

## 📸 Screens (In-App)

- Modern hero + curated brand strip
- Filterable, sortable product grid
- Full product detail with image gallery + reviews
- Sleek cart & step-by-step checkout
- Order tracker with progress dots
- Admin dashboard with stats, product CRUD, orders & users

---

## 💡 Ideas for Extending

- Coupon/promo code engine
- Real payment gateway (Stripe / Razorpay)
- Product image upload UI in admin (backend endpoint already exists)
- Sales analytics with charts (Chart.js)
- CSV import / export for products & orders
- Email notifications (`.env` SMTP is wired via Nodemailer)

---

## 📄 License

ISC — free to use for educational and personal projects.

---

Made with ❤️ for students learning **full-stack development**.
