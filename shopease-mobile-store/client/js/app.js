/* ============================================================
 * ShopEase Mobile Store — Frontend Application (Vanilla JS)
 * Handles: header/footer render, auth, products, cart, wishlist,
 * checkout, orders, account, and admin dashboard.
 * ============================================================ */
(() => {
  'use strict';

  const API = '/api';
  const TOKEN_KEY = 'shopease_token';
  const USER_KEY = 'shopease_user';

  /* ------------------ State ------------------ */
  const state = {
    token: localStorage.getItem(TOKEN_KEY) || '',
    user: safeJSON(localStorage.getItem(USER_KEY)),
    products: [],
    cartCount: 0,
    wishlistCount: 0
  };

  const page = document.body.dataset.page || 'home';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function safeJSON(v, fb = null) { try { return v ? JSON.parse(v) : fb; } catch { return fb; } }
  function fmt(v) { return `\u20B9${Number(v || 0).toLocaleString('en-IN')}`; }
  function priceOf(p) { return p.discountPrice && Number(p.discountPrice) > 0 ? Number(p.discountPrice) : Number(p.price || 0); }
  function discountPct(p) { if (!p.discountPrice) return 0; return Math.round(100 - (Number(p.discountPrice) / Number(p.price) * 100)); }
  function stars(v) {
    const filled = Math.round(Number(v || 0));
    return Array.from({ length: 5 }).map((_, i) => `<i class="bi ${i < filled ? 'bi-star-fill text-warning' : 'bi-star text-muted'}"></i>`).join('');
  }

  function setAuth(token, user) {
    state.token = token || '';
    state.user = user || null;
    if (token) { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(user)); }
    else { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); }
    renderHeader();
  }

  /* ------------------ HTTP ------------------ */
  async function api(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = { ...(options.headers || {}) };
    if (method !== 'GET' && method !== 'HEAD' && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    const body = method === 'GET' || method === 'HEAD' ? undefined :
                 options.body instanceof FormData ? options.body :
                 options.body ? JSON.stringify(options.body) : undefined;
    const res = await fetch(`${API}${path}`, { method, headers, body, credentials: 'include' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Something went wrong');
    return data;
  }

  /* ------------------ Toast ------------------ */
  function toast(msg, type = 'success') {
    let box = $('.toast-container');
    if (!box) { box = document.createElement('div'); box.className = 'toast-container'; document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = `mini-toast ${type}`;
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => t.remove(), 2500);
  }

  /* ------------------ Header / Footer ------------------ */
  function renderHeader() {
    const h = $('[data-app-header]');
    if (!h) return;
    const isAdmin = state.user && state.user.role === 'admin';
    h.innerHTML = `
      <nav class="site-header">
        <div class="container-fluid px-3 px-lg-5 py-2">
          <div class="row g-2 align-items-center">
            <div class="col-6 col-lg-2 order-1">
              <a href="/" class="brand text-decoration-none">Shop<span>Ease</span></a>
            </div>
            <div class="col-12 col-lg-5 order-3 order-lg-2 position-relative">
              <form class="search-shell" role="search" onsubmit="event.preventDefault(); window.location.href='/products.html?q='+encodeURIComponent(this.q.value.trim());">
                <i class="bi bi-search text-muted"></i>
                <input name="q" type="search" placeholder="Search phones, brands, accessories..." data-search autocomplete="off" data-testid="header-search-input" />
                <button class="btn btn-brand" type="submit" data-testid="header-search-btn"><i class="bi bi-search"></i></button>
              </form>
              <div class="suggestions" data-suggestions hidden></div>
            </div>
            <div class="col-6 col-lg-5 order-2 order-lg-3">
              <div class="d-flex justify-content-end align-items-center gap-2">
                ${state.user
                  ? `<a href="${isAdmin ? '/admin.html' : '/account.html'}" class="header-pill d-none d-md-inline-flex" data-testid="header-account-link"><i class="bi bi-person-circle"></i> ${state.user.name.split(' ')[0]}</a>`
                  : `<a href="/login.html" class="header-pill d-none d-md-inline-flex" data-testid="header-login-link"><i class="bi bi-box-arrow-in-right"></i> Login</a>`
                }
                <a href="/wishlist.html" class="header-pill" title="Wishlist" data-testid="header-wishlist-link">
                  <i class="bi bi-heart"></i><span class="badge-count" data-wishlist-count>0</span>
                </a>
                <a href="/cart.html" class="header-pill" title="Cart" data-testid="header-cart-link">
                  <i class="bi bi-bag"></i><span class="badge-count" data-cart-count>0</span>
                </a>
                ${state.user ? `<button class="btn btn-outline-light btn-sm rounded-pill" data-logout data-testid="header-logout-btn"><i class="bi bi-box-arrow-right"></i></button>` : ''}
              </div>
            </div>
          </div>
        </div>
        <div class="category-strip d-none d-md-block">
          <div class="container-fluid px-3 px-lg-5">
            <a class="cat-link" href="/products.html"><i class="bi bi-grid"></i> All Products</a>
            <a class="cat-link" href="/products.html?category=Mobile+Phones"><i class="bi bi-phone"></i> Mobile Phones</a>
            <a class="cat-link" href="/products.html?category=Accessories"><i class="bi bi-headphones"></i> Accessories</a>
            <a class="cat-link" href="/products.html?featured=1"><i class="bi bi-stars"></i> Featured</a>
            <a class="cat-link" href="/products.html?trending=1"><i class="bi bi-fire"></i> Trending</a>
            <a class="cat-link" href="/products.html?latest=1"><i class="bi bi-lightning-charge"></i> Latest</a>
            ${isAdmin ? '<a class="cat-link" href="/admin.html"><i class="bi bi-speedometer2"></i> Admin</a>' : ''}
          </div>
        </div>
      </nav>
    `;
    bindLogout();
    bindSearchSuggestions();
    refreshCounts();
  }

  function renderFooter() {
    const f = $('[data-app-footer]');
    if (!f) return;
    f.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="row g-4">
            <div class="col-md-4">
              <div class="brand text-white h4 mb-2">Shop<span style="color:var(--brand)">Ease</span></div>
              <p class="text-white-50 small mb-0">Premium mobile shopping experience. Discover latest phones, accessories, and exclusive deals.</p>
              <div class="d-flex gap-3 mt-3 fs-4">
                <a href="#" aria-label="Facebook"><i class="bi bi-facebook"></i></a>
                <a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
                <a href="#" aria-label="Twitter"><i class="bi bi-twitter-x"></i></a>
                <a href="#" aria-label="YouTube"><i class="bi bi-youtube"></i></a>
              </div>
            </div>
            <div class="col-6 col-md-2"><h6>Shop</h6>
              <a href="/products.html">All Products</a>
              <a href="/products.html?category=Mobile+Phones">Phones</a>
              <a href="/products.html?category=Accessories">Accessories</a>
              <a href="/products.html?featured=1">Deals</a>
            </div>
            <div class="col-6 col-md-2"><h6>Account</h6>
              <a href="/login.html">Login</a>
              <a href="/register.html">Register</a>
              <a href="/orders.html">Orders</a>
              <a href="/wishlist.html">Wishlist</a>
            </div>
            <div class="col-md-4"><h6>Contact</h6>
              <p class="text-white-50 small mb-1"><i class="bi bi-geo-alt"></i> New Delhi, India</p>
              <p class="text-white-50 small mb-1"><i class="bi bi-telephone"></i> +91 98765 43210</p>
              <p class="text-white-50 small mb-1"><i class="bi bi-envelope"></i> support@shopease.local</p>
            </div>
          </div>
          <div class="foot-bottom d-flex flex-wrap justify-content-between gap-2">
            <span>&copy; <span data-year></span> ShopEase Mobile Store. All rights reserved.</span>
            <span>Built with Node.js, Express &amp; Bootstrap 5</span>
          </div>
        </div>
      </footer>
    `;
    const y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();
  }

  function bindLogout() {
    const btn = document.querySelector('[data-logout]');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      try { await api('/auth/logout', { method: 'POST' }); } catch {}
      setAuth('', null);
      window.location.href = '/';
    });
  }

  function bindSearchSuggestions() {
    const input = $('[data-search]');
    const box = $('[data-suggestions]');
    if (!input || !box) return;
    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (!q) { box.hidden = true; box.innerHTML = ''; return; }
      timer = setTimeout(async () => {
        try {
          const data = await api(`/products/suggestions?q=${encodeURIComponent(q)}`);
          const items = data.suggestions || [];
          box.innerHTML = items.length
            ? items.map(p => `<a class="suggestion-item" href="/product.html?id=${p.id}"><div class="fw-semibold">${p.name}</div><small class="text-muted">${p.brand} · ${p.category}</small></a>`).join('')
            : '<div class="suggestion-item text-muted">No matches</div>';
          box.hidden = false;
        } catch { box.hidden = true; }
      }, 200);
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('[data-search]') && !e.target.closest('[data-suggestions]')) box.hidden = true; });
  }

  async function refreshCounts() {
    if (!state.token) {
      const c = $('[data-cart-count]'); if (c) c.textContent = '0';
      const w = $('[data-wishlist-count]'); if (w) w.textContent = '0';
      return;
    }
    try {
      const [cart, wish] = await Promise.all([api('/cart'), api('/wishlist')]);
      state.cartCount = (cart.items || []).reduce((s, i) => s + Number(i.quantity || 0), 0);
      state.wishlistCount = (wish.items || []).length;
      const c = $('[data-cart-count]'); if (c) c.textContent = state.cartCount;
      const w = $('[data-wishlist-count]'); if (w) w.textContent = state.wishlistCount;
    } catch { /* ignore */ }
  }

  /* ------------------ Product Card ------------------ */
  function productCard(p) {
    const img = (p.images && p.images[0]) || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80';
    const off = discountPct(p);
    const outOfStock = Number(p.stock) <= 0;
    return `
      <div class="col-6 col-md-4 col-lg-3 mb-4">
        <div class="product-card fade-up" data-testid="product-card-${p.id}">
          <div class="thumb">
            <a href="/product.html?id=${p.id}"><img src="${img}" alt="${p.name}" loading="lazy"></a>
            ${off > 0 ? `<span class="badge-ribbon">${off}% OFF</span>` : ''}
            ${outOfStock ? `<span class="badge-ribbon stock-out" style="top:${off>0?'44px':'12px'}">Out of stock</span>` : ''}
            <button class="wish-btn" data-add-wishlist="${p.id}" title="Add to wishlist" data-testid="wish-btn-${p.id}"><i class="bi bi-heart"></i></button>
          </div>
          <div class="body">
            <div class="brand">${p.brand}</div>
            <a href="/product.html?id=${p.id}" class="text-decoration-none">
              <h5 class="title">${p.name}</h5>
            </a>
            <div class="d-flex align-items-center gap-2">
              <span class="rating"><i class="bi bi-star-fill"></i> ${p.rating || 0}</span>
              <small class="text-muted">(${p.reviewsCount || 0})</small>
            </div>
            <div class="prices">
              <span class="price">${fmt(priceOf(p))}</span>
              ${p.discountPrice ? `<span class="compare">${fmt(p.price)}</span><span class="off">${off}% off</span>` : ''}
            </div>
            <div class="actions">
              <button class="btn btn-outline-dark btn-sm" data-add-cart="${p.id}" ${outOfStock?'disabled':''} data-testid="add-cart-btn-${p.id}"><i class="bi bi-bag-plus"></i> Add</button>
              <button class="btn btn-brand btn-sm" data-buy-now="${p.id}" ${outOfStock?'disabled':''} data-testid="buy-now-btn-${p.id}"><i class="bi bi-lightning-charge"></i> Buy</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindProductActions(scope = document) {
    $$('[data-add-cart]', scope).forEach(b => b.addEventListener('click', async () => {
      if (!state.token) { window.location.href = '/login.html'; return; }
      try {
        await api('/cart/items', { method: 'POST', body: { productId: Number(b.dataset.addCart), quantity: 1 } });
        toast('Added to cart', 'success'); refreshCounts();
      } catch (e) { toast(e.message, 'error'); }
    }));
    $$('[data-add-wishlist]', scope).forEach(b => b.addEventListener('click', async () => {
      if (!state.token) { window.location.href = '/login.html'; return; }
      try {
        await api('/wishlist/items', { method: 'POST', body: { productId: Number(b.dataset.addWishlist) } });
        toast('Added to wishlist', 'success'); refreshCounts();
        b.classList.add('active'); b.innerHTML = '<i class="bi bi-heart-fill"></i>';
      } catch (e) { toast(e.message, 'error'); }
    }));
    $$('[data-buy-now]', scope).forEach(b => b.addEventListener('click', async () => {
      if (!state.token) { window.location.href = '/login.html'; return; }
      try {
        await api('/cart/items', { method: 'POST', body: { productId: Number(b.dataset.buyNow), quantity: 1 } });
        window.location.href = '/checkout.html';
      } catch (e) { toast(e.message, 'error'); }
    }));
  }

  function skeletonGrid(n = 8) {
    return Array.from({ length: n }).map(() => `
      <div class="col-6 col-md-4 col-lg-3 mb-4">
        <div class="product-card p-3">
          <div class="skeleton mb-3" style="height:180px;border-radius:12px"></div>
          <div class="skeleton mb-2" style="height:14px;width:60%"></div>
          <div class="skeleton mb-2" style="height:14px"></div>
          <div class="skeleton" style="height:14px;width:40%"></div>
        </div>
      </div>`).join('');
  }

  /* ------------------ Home ------------------ */
  async function renderHome() {
    const feat = $('[data-featured-grid]'), trend = $('[data-trending-grid]'), latest = $('[data-latest-grid]'), brands = $('[data-top-brands]');
    [feat, trend, latest].forEach(el => el && (el.innerHTML = skeletonGrid(4)));
    try {
      const [fData, tData, lData] = await Promise.all([
        api('/products?featured=1&limit=8'),
        api('/products?trending=1&limit=8'),
        api('/products?latest=1&limit=8')
      ]);
      if (feat) feat.innerHTML = (fData.products || []).map(productCard).join('') || '<div class="col-12 text-muted">No featured products.</div>';
      if (trend) trend.innerHTML = (tData.products || []).map(productCard).join('') || '<div class="col-12 text-muted">No trending products.</div>';
      if (latest) latest.innerHTML = (lData.products || []).map(productCard).join('') || '<div class="col-12 text-muted">No latest products.</div>';
      bindProductActions();
    } catch (e) { toast(e.message, 'error'); }

    if (brands) {
      const list = ['Apple', 'Samsung', 'OnePlus', 'Google', 'Xiaomi', 'Vivo', 'Oppo', 'Realme', 'Nothing', 'Motorola'];
      brands.innerHTML = list.map(b => `<a class="chip" href="/products.html?brand=${encodeURIComponent(b)}">${b}</a>`).join('');
    }
  }

  /* ------------------ Products listing ------------------ */
  async function renderProducts() {
    const grid = $('[data-product-grid]');
    if (!grid) return;
    const params = new URLSearchParams(window.location.search);
    grid.innerHTML = skeletonGrid(8);

    const qs = params.toString();
    try {
      const data = await api(`/products${qs ? '?' + qs : ''}`);
      const products = data.products || [];
      state.products = products;
      grid.innerHTML = products.length ? products.map(productCard).join('') : '<div class="col-12"><div class="empty-state"><i class="bi bi-search"></i><h3>No products found</h3><p class="text-muted">Try changing filters or search terms.</p></div></div>';
      bindProductActions();
      const info = $('[data-result-info]');
      if (info) info.textContent = `Showing ${products.length} of ${data.pagination?.total || products.length} products`;
    } catch (e) { toast(e.message, 'error'); }

    // Filter interactions
    const filterForm = $('[data-filter-form]');
    if (filterForm) {
      // prefill from URL
      ['q', 'category', 'brand', 'minPrice', 'maxPrice', 'sort'].forEach(k => {
        const el = filterForm.elements[k]; if (el && params.get(k)) el.value = params.get(k);
      });
      filterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(filterForm);
        const url = new URL(window.location.href);
        url.search = '';
        fd.forEach((v, k) => { if (v) url.searchParams.set(k, v); });
        window.location.href = url.toString();
      });
      $('[data-filter-reset]')?.addEventListener('click', () => { window.location.href = '/products.html'; });
    }
  }

  /* ------------------ Product Detail ------------------ */
  async function renderProduct() {
    const container = $('[data-product-detail]');
    if (!container) return;
    const id = new URLSearchParams(window.location.search).get('id');
    if (!id) { container.innerHTML = '<div class="empty-state">No product selected.</div>'; return; }
    try {
      const data = await api(`/products/${id}`);
      const p = data.product;
      const images = p.images && p.images.length ? p.images : ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80'];
      const off = discountPct(p);
      container.innerHTML = `
        <div class="row g-4">
          <div class="col-lg-6">
            <div class="pd-gallery">
              <div class="pd-main"><img src="${images[0]}" alt="${p.name}" id="pdMainImg"></div>
              <div class="pd-thumbs">
                ${images.map((img, i) => `<img src="${img}" alt="thumb" class="${i===0?'active':''}" data-thumb="${img}">`).join('')}
              </div>
            </div>
          </div>
          <div class="col-lg-6 pd-info">
            <span class="section-kicker">${p.brand} · ${p.category}</span>
            <h1 class="mt-2">${p.name}</h1>
            <div class="d-flex align-items-center gap-2 mb-3">
              <span class="rating" style="background:var(--success);color:#fff;padding:2px 10px;border-radius:999px;font-weight:700;font-size:.85rem;"><i class="bi bi-star-fill"></i> ${p.rating || 0}</span>
              <small class="text-muted">${p.reviewsCount || 0} reviews</small>
              <span class="ms-2 ${Number(p.stock)>0 ? 'text-success' : 'text-danger'} fw-semibold small"><i class="bi ${Number(p.stock)>0?'bi-check-circle-fill':'bi-x-circle-fill'}"></i> ${Number(p.stock)>0 ? 'In stock' : 'Out of stock'}</span>
            </div>
            <div class="mb-3">
              <span class="price">${fmt(priceOf(p))}</span>
              ${p.discountPrice ? `<span class="compare">${fmt(p.price)}</span><span class="off">${off}% off</span>` : ''}
            </div>
            <p class="text-muted">${p.description}</p>
            <div class="d-flex gap-2 flex-wrap mb-4">
              <button class="btn btn-outline-dark" data-add-cart="${p.id}" ${Number(p.stock)<=0?'disabled':''} data-testid="pd-add-cart"><i class="bi bi-bag-plus"></i> Add to Cart</button>
              <button class="btn btn-brand" data-buy-now="${p.id}" ${Number(p.stock)<=0?'disabled':''} data-testid="pd-buy-now"><i class="bi bi-lightning-charge"></i> Buy Now</button>
              <button class="btn btn-ghost" data-add-wishlist="${p.id}" data-testid="pd-wishlist"><i class="bi bi-heart"></i> Wishlist</button>
            </div>
            <div class="row g-3">
              ${Object.entries(p.specifications || {}).map(([g, kv]) => `
                <div class="col-md-6">
                  <div class="spec-block">
                    <strong>${g}</strong>
                    <div class="mt-2">
                      ${Object.entries(kv).map(([k, v]) => `<div class="spec-row"><span class="text-muted">${k}</span><span>${v}</span></div>`).join('')}
                    </div>
                  </div>
                </div>`).join('')}
            </div>
          </div>
        </div>
        <div class="mt-5">
          <h3 class="mb-3">Customer Reviews</h3>
          <div id="reviewList" class="mb-4">
            ${(data.reviews || []).length ? data.reviews.map(r => `
              <div class="soft-card mb-3">
                <div class="d-flex justify-content-between">
                  <strong>${r.userName}</strong>
                  <span>${'\u2605'.repeat(r.rating)}<span class="text-muted">${'\u2605'.repeat(5-r.rating)}</span></span>
                </div>
                <div class="fw-semibold mt-1">${r.title}</div>
                <div class="text-muted small">${r.comment}</div>
              </div>`).join('') : '<div class="empty-state"><i class="bi bi-chat-square-text"></i><h3>No reviews yet</h3><p class="text-muted">Be the first to review this product.</p></div>'}
          </div>
          ${state.user ? `
          <form id="reviewForm" class="soft-card">
            <h5 class="mb-3">Write a review</h5>
            <div class="row g-3">
              <div class="col-md-2"><label class="form-label">Rating (1-5)</label><input class="form-control" name="rating" type="number" min="1" max="5" required></div>
              <div class="col-md-4"><label class="form-label">Title</label><input class="form-control" name="title" required></div>
              <div class="col-md-6"><label class="form-label">Comment</label><input class="form-control" name="comment" required></div>
              <div class="col-12"><button class="btn btn-brand" type="submit" data-testid="review-submit"><i class="bi bi-send"></i> Submit Review</button></div>
            </div>
          </form>` : `<div class="alert alert-info"><i class="bi bi-info-circle"></i> Please <a href="/login.html">login</a> to write a review.</div>`}
        </div>
        ${(data.related || []).length ? `
          <div class="mt-5">
            <div class="section-header"><h2 class="section-title">Related Products</h2></div>
            <div class="row">${data.related.map(productCard).join('')}</div>
          </div>` : ''}
      `;
      bindProductActions();
      // gallery interactions
      $$('[data-thumb]').forEach(t => t.addEventListener('click', () => {
        $$('[data-thumb]').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        $('#pdMainImg').src = t.dataset.thumb;
      }));
      $('#pdMainImg')?.addEventListener('click', (e) => e.target.classList.toggle('zoomed'));
      // review form
      const rf = $('#reviewForm');
      if (rf) rf.addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(rf).entries());
        try {
          await api(`/products/${p.id}/reviews`, { method: 'POST', body });
          toast('Review submitted', 'success');
          renderProduct();
        } catch (err) { toast(err.message, 'error'); }
      });
    } catch (e) { container.innerHTML = `<div class="empty-state"><i class="bi bi-exclamation-triangle"></i><h3>${e.message}</h3></div>`; }
  }

  /* ------------------ Cart ------------------ */
  async function renderCart() {
    const wrap = $('[data-cart-page]');
    if (!wrap) return;
    if (!state.token) { wrap.innerHTML = loginPromptHTML('cart'); return; }
    try {
      const data = await api('/cart');
      const items = data.items || [];
      wrap.innerHTML = `
        <div class="row g-4">
          <div class="col-lg-8">
            <h1 class="mb-3">Your Cart <small class="text-muted">(${items.length} items)</small></h1>
            <div id="cartItems">
              ${items.length ? items.map(cartItemHTML).join('') : `<div class="empty-state"><i class="bi bi-bag"></i><h3>Your cart is empty</h3><p class="text-muted">Add some products to get started.</p><a class="btn btn-brand" href="/products.html">Continue Shopping</a></div>`}
            </div>
          </div>
          <div class="col-lg-4">
            ${items.length ? summaryHTML(data.pricing, '/checkout.html', 'Proceed to Checkout') : ''}
          </div>
        </div>
      `;
      bindCartButtons(data);
    } catch (e) { toast(e.message, 'error'); }
  }

  function cartItemHTML(item) {
    const img = item.product.images?.[0] || '';
    return `
      <div class="cart-item" data-item="${item.id}">
        <img src="${img}" alt="${item.product.name}">
        <div class="info">
          <div class="fw-semibold">${item.product.name}</div>
          <div class="text-muted small">${item.product.brand}</div>
          <div class="mt-1"><span class="fw-bold">${fmt(item.unitPrice)}</span> <small class="text-muted">x ${item.quantity} = ${fmt(item.lineTotal)}</small></div>
        </div>
        <div class="d-flex gap-2 align-items-center">
          <div class="qty">
            <button data-cart-dec="${item.id}" data-testid="cart-dec-${item.id}">−</button>
            <span>${item.quantity}</span>
            <button data-cart-inc="${item.id}" data-testid="cart-inc-${item.id}">+</button>
          </div>
          <button class="btn btn-ghost btn-icon" data-cart-remove="${item.id}" title="Remove" data-testid="cart-remove-${item.id}"><i class="bi bi-trash text-danger"></i></button>
        </div>
      </div>`;
  }

  function summaryHTML(pricing, ctaHref, ctaText) {
    return `
      <div class="summary-card">
        <h5 class="mb-3">Order Summary</h5>
        <div class="summary-row"><span>Subtotal</span><span>${fmt(pricing.subtotal)}</span></div>
        <div class="summary-row"><span>Tax (18% GST)</span><span>${fmt(pricing.taxAmount)}</span></div>
        <div class="summary-row"><span>Delivery</span><span>${pricing.deliveryCharge > 0 ? fmt(pricing.deliveryCharge) : 'FREE'}</span></div>
        <div class="summary-row total"><span>Total</span><span>${fmt(pricing.totalAmount)}</span></div>
        <a class="btn btn-brand btn-lg w-100 mt-3" href="${ctaHref}" data-testid="cart-checkout-btn">${ctaText} <i class="bi bi-arrow-right"></i></a>
        <div class="text-center text-muted small mt-2"><i class="bi bi-shield-lock"></i> Secure encrypted checkout</div>
      </div>`;
  }

  function bindCartButtons(data) {
    $$('[data-cart-remove]').forEach(b => b.addEventListener('click', async () => {
      try { await api(`/cart/items/${b.dataset.cartRemove}`, { method: 'DELETE' }); toast('Removed', 'success'); renderCart(); refreshCounts(); }
      catch (e) { toast(e.message, 'error'); }
    }));
    const change = async (id, qty) => {
      try { await api(`/cart/items/${id}`, { method: 'PATCH', body: { quantity: qty } }); renderCart(); refreshCounts(); }
      catch (e) { toast(e.message, 'error'); }
    };
    $$('[data-cart-inc]').forEach(b => b.addEventListener('click', () => {
      const it = data.items.find(i => String(i.id) === b.dataset.cartInc);
      change(it.id, Number(it.quantity) + 1);
    }));
    $$('[data-cart-dec]').forEach(b => b.addEventListener('click', () => {
      const it = data.items.find(i => String(i.id) === b.dataset.cartDec);
      if (it.quantity <= 1) return;
      change(it.id, Number(it.quantity) - 1);
    }));
  }

  /* ------------------ Wishlist ------------------ */
  async function renderWishlist() {
    const wrap = $('[data-wishlist-page]');
    if (!wrap) return;
    if (!state.token) { wrap.innerHTML = loginPromptHTML('wishlist'); return; }
    try {
      const data = await api('/wishlist');
      const items = data.items || [];
      wrap.innerHTML = `
        <h1 class="mb-3">My Wishlist <small class="text-muted">(${items.length} items)</small></h1>
        ${items.length ? `<div class="row">${items.map(it => productCard({
          ...it.product,
          id: it.product.id
        })).join('')}</div>` : `<div class="empty-state"><i class="bi bi-heart"></i><h3>Your wishlist is empty</h3><p class="text-muted">Save products you love to buy them later.</p><a class="btn btn-brand" href="/products.html">Browse Products</a></div>`}
      `;
      bindProductActions();
    } catch (e) { toast(e.message, 'error'); }
  }

  /* ------------------ Checkout ------------------ */
  async function renderCheckout() {
    const wrap = $('[data-checkout-page]');
    if (!wrap) return;
    if (!state.token) { wrap.innerHTML = loginPromptHTML('checkout'); return; }
    try {
      const data = await api('/cart');
      const items = data.items || [];
      if (!items.length) { wrap.innerHTML = `<div class="empty-state"><i class="bi bi-bag"></i><h3>Your cart is empty</h3><a class="btn btn-brand" href="/products.html">Shop Now</a></div>`; return; }
      wrap.innerHTML = `
        <h1 class="mb-4">Checkout</h1>
        <div class="row g-4">
          <div class="col-lg-7">
            <div class="surface-card p-4 mb-4">
              <h5 class="mb-3"><i class="bi bi-geo-alt"></i> Shipping Address</h5>
              <form id="checkoutForm" class="row g-3">
                <div class="col-md-6"><label class="form-label">Full Name</label><input class="form-control" name="fullName" required data-testid="checkout-name"></div>
                <div class="col-md-6"><label class="form-label">Phone (10 digits)</label><input class="form-control" name="phone" pattern="[6-9][0-9]{9}" required data-testid="checkout-phone"></div>
                <div class="col-12"><label class="form-label">Address</label><input class="form-control" name="address" required data-testid="checkout-address"></div>
                <div class="col-md-4"><label class="form-label">City</label><input class="form-control" name="city" required data-testid="checkout-city"></div>
                <div class="col-md-4"><label class="form-label">State</label><input class="form-control" name="state" required data-testid="checkout-state"></div>
                <div class="col-md-4"><label class="form-label">Pincode (6 digits)</label><input class="form-control" name="pincode" pattern="[0-9]{6}" required data-testid="checkout-pincode"></div>
                <div class="col-12"><hr>
                  <h5 class="mb-3"><i class="bi bi-credit-card"></i> Payment Method</h5>
                  <div class="row g-3">
                    <div class="col-md-6"><label class="form-check form-check-inline p-3 border rounded-3 w-100" style="cursor:pointer">
                      <input class="form-check-input me-2" type="radio" name="paymentMethod" value="cod" checked data-testid="pay-cod">
                      <span><i class="bi bi-cash-coin"></i> <strong>Cash on Delivery</strong><br><small class="text-muted">Pay when you receive the product</small></span>
                    </label></div>
                    <div class="col-md-6"><label class="form-check form-check-inline p-3 border rounded-3 w-100" style="cursor:pointer">
                      <input class="form-check-input me-2" type="radio" name="paymentMethod" value="razorpay" data-testid="pay-card">
                      <span><i class="bi bi-credit-card-2-front"></i> <strong>Card / UPI (Demo)</strong><br><small class="text-muted">Simulated payment gateway</small></span>
                    </label></div>
                  </div>
                </div>
                <div class="col-12"><button class="btn btn-brand btn-lg w-100" type="submit" data-testid="place-order-btn"><i class="bi bi-check2-circle"></i> Place Order</button></div>
              </form>
            </div>
          </div>
          <div class="col-lg-5">
            <div class="summary-card">
              <h5 class="mb-3">Order Summary</h5>
              ${items.map(it => `<div class="d-flex justify-content-between align-items-center mb-2">
                <div><small class="text-muted d-block">${it.product.brand}</small><span>${it.product.name}</span> <span class="text-muted">x${it.quantity}</span></div>
                <strong>${fmt(it.lineTotal)}</strong>
              </div>`).join('')}
              <hr>
              <div class="summary-row"><span>Subtotal</span><span>${fmt(data.pricing.subtotal)}</span></div>
              <div class="summary-row"><span>Tax</span><span>${fmt(data.pricing.taxAmount)}</span></div>
              <div class="summary-row"><span>Delivery</span><span>${data.pricing.deliveryCharge > 0 ? fmt(data.pricing.deliveryCharge) : 'FREE'}</span></div>
              <div class="summary-row total"><span>Total</span><span>${fmt(data.pricing.totalAmount)}</span></div>
            </div>
          </div>
        </div>
      `;
      $('#checkoutForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.target).entries());
        try {
          const res = await api('/orders', { method: 'POST', body });
          window.location.href = `/orders.html?placed=${res.order.id}`;
        } catch (err) { toast(err.message, 'error'); }
      });
    } catch (e) { toast(e.message, 'error'); }
  }

  /* ------------------ Orders ------------------ */
  async function renderOrders() {
    const wrap = $('[data-orders-page]');
    if (!wrap) return;
    if (!state.token) { wrap.innerHTML = loginPromptHTML('orders'); return; }
    const placed = new URLSearchParams(window.location.search).get('placed');
    try {
      const data = await api('/orders');
      const orders = data.orders || [];
      wrap.innerHTML = `
        ${placed ? `<div class="alert alert-success"><i class="bi bi-check-circle-fill"></i> Order <strong>#${placed}</strong> placed successfully! You'll receive updates on your account.</div>` : ''}
        <h1 class="mb-4">My Orders</h1>
        ${orders.length ? orders.map(orderCardHTML).join('') : `<div class="empty-state"><i class="bi bi-receipt"></i><h3>No orders yet</h3><a class="btn btn-brand" href="/products.html">Shop Now</a></div>`}
      `;
      $$('[data-cancel-order]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('Cancel this order?')) return;
        try { await api(`/orders/${b.dataset.cancelOrder}/cancel`, { method: 'PATCH' }); toast('Order cancelled', 'success'); renderOrders(); }
        catch (e) { toast(e.message, 'error'); }
      }));
    } catch (e) { toast(e.message, 'error'); }
  }

  function orderCardHTML(o) {
    const canCancel = !['delivered', 'cancelled'].includes(o.status);
    const steps = ['pending', 'confirmed', 'shipped', 'delivered'];
    const idx = o.status === 'cancelled' ? -1 : steps.indexOf(o.status);
    return `
      <div class="surface-card p-4 mb-3">
        <div class="d-flex justify-content-between flex-wrap gap-2 mb-2">
          <div>
            <strong>Order #${o.id}</strong>
            <span class="status-pill status-${o.status} ms-2">${o.status}</span>
          </div>
          <div class="fw-bold">${fmt(o.totalAmount)}</div>
        </div>
        <div class="text-muted small mb-3">Placed on ${new Date(o.createdAt).toLocaleString()} · ${o.paymentMethod.toUpperCase()}</div>
        ${o.status !== 'cancelled' ? `
          <div class="tracker">
            ${steps.map((s, i) => `
              <div class="step ${i < idx ? 'done' : ''} ${i === idx ? 'active' : ''}"><div class="dot">${i+1}</div><div class="small text-muted mt-1">${s}</div></div>
              ${i < steps.length - 1 ? `<div class="line" style="${i < idx ? 'background:var(--success)' : ''}"></div>` : ''}
            `).join('')}
          </div>` : ''}
        <div class="mt-3">
          ${(o.items || []).map(it => `<div class="d-flex align-items-center gap-2 mb-2">
            ${it.image ? `<img src="${it.image}" style="width:44px;height:44px;object-fit:cover;border-radius:8px">` : ''}
            <div class="flex-fill"><div>${it.name}</div><small class="text-muted">${it.brand} · Qty ${it.quantity}</small></div>
            <strong>${fmt(it.price * it.quantity)}</strong>
          </div>`).join('')}
        </div>
        ${canCancel ? `<button class="btn btn-outline-dark btn-sm mt-2" data-cancel-order="${o.id}" data-testid="cancel-order-${o.id}"><i class="bi bi-x-circle"></i> Cancel Order</button>` : ''}
      </div>`;
  }

  /* ------------------ Account ------------------ */
  async function renderAccount() {
    const wrap = $('[data-account-page]');
    if (!wrap) return;
    if (!state.user) { wrap.innerHTML = loginPromptHTML('account'); return; }
    try {
      const data = await api('/auth/me');
      const u = data.user; const addrs = data.addresses || [];
      wrap.innerHTML = `
        <div class="row g-4">
          <div class="col-lg-4">
            <div class="surface-card p-4 text-center">
              <div style="width:88px;height:88px;border-radius:50%;background:var(--brand-light);color:var(--brand-dark);display:inline-flex;align-items:center;justify-content:center;font-size:2rem;font-weight:800;margin-bottom:.75rem">${(u.name || 'U')[0].toUpperCase()}</div>
              <h4 class="mb-0">${u.name}</h4>
              <div class="text-muted small">${u.email}</div>
              <div class="text-muted small">${u.phone}</div>
              <hr>
              <div class="d-grid gap-2">
                <a class="btn btn-ghost" href="/orders.html"><i class="bi bi-receipt"></i> My Orders</a>
                <a class="btn btn-ghost" href="/wishlist.html"><i class="bi bi-heart"></i> Wishlist</a>
                <a class="btn btn-ghost" href="/cart.html"><i class="bi bi-bag"></i> Cart</a>
              </div>
            </div>
          </div>
          <div class="col-lg-8">
            <div class="surface-card p-4 mb-4">
              <h5 class="mb-3"><i class="bi bi-person"></i> Update Profile</h5>
              <form id="profileForm" class="row g-3">
                <div class="col-md-6"><label class="form-label">Full Name</label><input class="form-control" name="name" value="${u.name}"></div>
                <div class="col-md-6"><label class="form-label">Phone</label><input class="form-control" name="phone" value="${u.phone}"></div>
                <div class="col-12"><button class="btn btn-brand" type="submit"><i class="bi bi-save"></i> Save Changes</button></div>
              </form>
            </div>
            <div class="surface-card p-4 mb-4">
              <h5 class="mb-3"><i class="bi bi-shield-lock"></i> Change Password</h5>
              <form id="pwdForm" class="row g-3">
                <div class="col-md-6"><label class="form-label">Current Password</label><input class="form-control" name="currentPassword" type="password" required></div>
                <div class="col-md-6"><label class="form-label">New Password (min 8 chars)</label><input class="form-control" name="newPassword" type="password" minlength="8" required></div>
                <div class="col-12"><button class="btn btn-outline-dark" type="submit">Update Password</button></div>
              </form>
            </div>
            <div class="surface-card p-4">
              <h5 class="mb-3"><i class="bi bi-geo-alt"></i> Saved Addresses</h5>
              <div class="row g-3 mb-3">
                ${addrs.length ? addrs.map(a => `<div class="col-md-6"><div class="soft-card"><strong>${a.label || 'Address'}</strong>${a.isDefault ? ' <span class="chip">Default</span>' : ''}<div class="mt-1">${a.fullName} · ${a.phone}</div><div class="text-muted small">${a.address}, ${a.city}, ${a.state} - ${a.pincode}</div></div></div>`).join('') : '<div class="col-12 text-muted">No addresses saved yet.</div>'}
              </div>
              <form id="addrForm" class="row g-2">
                <div class="col-md-4"><input class="form-control" name="label" placeholder="Label (Home / Office)"></div>
                <div class="col-md-4"><input class="form-control" name="fullName" placeholder="Full Name" required></div>
                <div class="col-md-4"><input class="form-control" name="phone" placeholder="Phone" pattern="[6-9][0-9]{9}" required></div>
                <div class="col-12"><input class="form-control" name="address" placeholder="Address line" required></div>
                <div class="col-md-4"><input class="form-control" name="city" placeholder="City" required></div>
                <div class="col-md-4"><input class="form-control" name="state" placeholder="State" required></div>
                <div class="col-md-4"><input class="form-control" name="pincode" placeholder="Pincode" pattern="[0-9]{6}" required></div>
                <div class="col-12"><button class="btn btn-brand" type="submit"><i class="bi bi-plus"></i> Add Address</button></div>
              </form>
            </div>
          </div>
        </div>
      `;
      $('#profileForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.target).entries());
        try { const res = await api('/auth/me', { method: 'PUT', body }); setAuth(state.token, res.user); toast('Profile updated', 'success'); }
        catch (err) { toast(err.message, 'error'); }
      });
      $('#pwdForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.target).entries());
        try { await api('/auth/change-password', { method: 'POST', body }); toast('Password updated', 'success'); e.target.reset(); }
        catch (err) { toast(err.message, 'error'); }
      });
      $('#addrForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.target).entries());
        try { await api('/auth/addresses', { method: 'POST', body }); toast('Address added', 'success'); renderAccount(); }
        catch (err) { toast(err.message, 'error'); }
      });
    } catch (e) { toast(e.message, 'error'); }
  }

  function loginPromptHTML(what) {
    return `<div class="empty-state"><i class="bi bi-lock"></i><h3>Please login to access your ${what}</h3><a class="btn btn-brand mt-2" href="/login.html">Login</a> <a class="btn btn-ghost mt-2" href="/register.html">Create Account</a></div>`;
  }

  /* ------------------ Auth Forms ------------------ */
  function bindAuthForms() {
    $$('form[data-api-form]').forEach(form => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(form).entries());
        if (body.confirmPassword && body.password !== body.confirmPassword) { toast('Passwords do not match', 'error'); return; }
        try {
          const method = (form.getAttribute('method') || 'POST').toUpperCase();
          const data = await api(form.dataset.endpoint, { method, body });
          if (data.token && data.user) setAuth(data.token, data.user);
          toast(data.message || 'Success', 'success');
          const redirect = form.dataset.redirect;
          if (redirect) setTimeout(() => window.location.href = redirect, 500);
        } catch (err) { toast(err.message, 'error'); }
      });
    });
  }

  /* ------------------ Admin ------------------ */
  async function renderAdmin() {
    const wrap = $('[data-admin-page]');
    if (!wrap) return;
    if (!state.user || state.user.role !== 'admin') {
      wrap.innerHTML = `<div class="empty-state"><i class="bi bi-shield-lock"></i><h3>Admin access required</h3><p class="text-muted">Sign in with the shopkeeper account.</p><a class="btn btn-brand" href="/admin-login.html">Admin Login</a></div>`;
      return;
    }
    try {
      const [statsRes, usersRes, productsRes, ordersRes] = await Promise.all([
        api('/admin/stats'), api('/admin/users'), api('/admin/products'), api('/admin/orders')
      ]);
      const s = statsRes.stats;
      wrap.innerHTML = `
        <div class="admin-shell">
          <aside class="admin-sidebar">
            <div class="brand mb-3 h5">Shop<span style="color:var(--brand)">Ease</span></div>
            <a href="#dash" class="active" data-tab="dash"><i class="bi bi-speedometer2"></i> Dashboard</a>
            <a href="#products" data-tab="products"><i class="bi bi-box-seam"></i> Products</a>
            <a href="#orders" data-tab="orders"><i class="bi bi-receipt"></i> Orders</a>
            <a href="#users" data-tab="users"><i class="bi bi-people"></i> Users</a>
            <a href="/" class="mt-3"><i class="bi bi-arrow-left"></i> Back to Store</a>
          </aside>
          <main class="admin-main">
            <section data-panel="dash">
              <h1 class="mb-4">Dashboard</h1>
              <div class="row g-3 mb-4">
                <div class="col-md-3"><div class="stat-card"><div class="label">Users</div><div class="value">${s.totalUsers}</div></div></div>
                <div class="col-md-3"><div class="stat-card"><div class="label">Products</div><div class="value">${s.totalProducts}</div></div></div>
                <div class="col-md-3"><div class="stat-card"><div class="label">Orders</div><div class="value">${s.totalOrders}</div></div></div>
                <div class="col-md-3"><div class="stat-card"><div class="label">Revenue</div><div class="value">${fmt(s.revenue)}</div></div></div>
              </div>
              <div class="surface-card p-3">
                <h5 class="mb-3">Recent Orders</h5>
                <div class="table-responsive"><table class="table align-middle">
                  <thead><tr><th>#</th><th>Total</th><th>Status</th><th>Placed</th></tr></thead>
                  <tbody>${(ordersRes.orders || []).slice(0, 8).map(o => `<tr><td>#${o.id}</td><td>${fmt(o.totalAmount)}</td><td><span class="status-pill status-${o.status}">${o.status}</span></td><td>${new Date(o.createdAt).toLocaleDateString()}</td></tr>`).join('') || '<tr><td colspan="4" class="text-muted text-center">No orders yet</td></tr>'}</tbody>
                </table></div>
              </div>
            </section>

            <section data-panel="products" hidden>
              <div class="d-flex justify-content-between mb-3"><h1>Products</h1><button class="btn btn-brand" data-open-product-form><i class="bi bi-plus-circle"></i> Add Product</button></div>
              <div class="surface-card p-4 mb-4" data-product-form-wrap hidden>
                <h5 class="mb-3" data-form-title>Add New Product</h5>
                <form id="adminProductForm" class="row g-3">
                  <input type="hidden" name="id" data-product-id>
                  <div class="col-md-6"><label class="form-label">Name</label><input class="form-control" name="name" required></div>
                  <div class="col-md-3"><label class="form-label">Brand</label><input class="form-control" name="brand" required></div>
                  <div class="col-md-3"><label class="form-label">Category</label><input class="form-control" name="category" required></div>
                  <div class="col-12"><label class="form-label">Description</label><textarea class="form-control" name="description" rows="2" required></textarea></div>
                  <div class="col-md-3"><label class="form-label">Price</label><input class="form-control" name="price" type="number" min="1" required></div>
                  <div class="col-md-3"><label class="form-label">Discount Price</label><input class="form-control" name="discountPrice" type="number" min="0"></div>
                  <div class="col-md-3"><label class="form-label">Stock</label><input class="form-control" name="stock" type="number" min="0" required></div>
                  <div class="col-md-3"><label class="form-label">Rating (0-5)</label><input class="form-control" name="rating" type="number" step="0.1" min="0" max="5"></div>
                  <div class="col-12"><label class="form-label">Images (comma-separated URLs)</label><input class="form-control" name="images" placeholder="https://..., https://..."></div>
                  <div class="col-12"><label class="form-label">Specifications (JSON)</label><textarea class="form-control font-monospace" name="specifications" rows="3" placeholder='{"Display":{"Size":"6.1 inch"}}'></textarea></div>
                  <div class="col-12 d-flex gap-3 flex-wrap">
                    <label class="form-check"><input class="form-check-input" type="checkbox" name="isFeatured" value="1"> Featured</label>
                    <label class="form-check"><input class="form-check-input" type="checkbox" name="isTrending" value="1"> Trending</label>
                    <label class="form-check"><input class="form-check-input" type="checkbox" name="isLatest" value="1"> Latest</label>
                  </div>
                  <div class="col-12 d-flex gap-2"><button class="btn btn-brand" type="submit"><i class="bi bi-save"></i> Save</button><button class="btn btn-ghost" type="button" data-cancel-product-form>Cancel</button></div>
                </form>
              </div>
              <div class="surface-card p-3"><div class="table-responsive"><table class="table align-middle">
                <thead><tr><th>Name</th><th>Brand</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
                <tbody>${(productsRes.products || []).map(p => `<tr>
                  <td>${p.name}</td><td>${p.brand}</td><td>${p.category}</td>
                  <td>${fmt(priceOf(p))} ${p.discountPrice ? `<small class="text-muted text-decoration-line-through d-block">${fmt(p.price)}</small>` : ''}</td>
                  <td>${p.stock}</td>
                  <td><button class="btn btn-sm btn-ghost me-1" data-edit-product='${JSON.stringify(p).replace(/'/g, "&apos;")}'><i class="bi bi-pencil"></i></button>
                      <button class="btn btn-sm btn-outline-danger" data-delete-product="${p.id}"><i class="bi bi-trash"></i></button></td>
                </tr>`).join('')}</tbody>
              </table></div></div>
            </section>

            <section data-panel="orders" hidden>
              <h1 class="mb-3">All Orders</h1>
              <div class="surface-card p-3"><div class="table-responsive"><table class="table align-middle">
                <thead><tr><th>#</th><th>User</th><th>Total</th><th>Status</th><th>Payment</th><th>Placed</th><th>Update</th></tr></thead>
                <tbody>${(ordersRes.orders || []).map(o => `<tr>
                  <td>#${o.id}</td><td>${o.userName || '-'}</td><td>${fmt(o.totalAmount)}</td>
                  <td><span class="status-pill status-${o.status}">${o.status}</span></td>
                  <td>${o.paymentMethod}</td>
                  <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>
                    <select class="form-select form-select-sm" data-update-order="${o.id}" style="width:auto;display:inline-block">
                      ${['pending','confirmed','shipped','delivered','cancelled'].map(st => `<option value="${st}" ${o.status===st?'selected':''}>${st}</option>`).join('')}
                    </select>
                  </td></tr>`).join('') || '<tr><td colspan="7" class="text-muted text-center">No orders</td></tr>'}</tbody>
              </table></div></div>
            </section>

            <section data-panel="users" hidden>
              <h1 class="mb-3">Users</h1>
              <div class="surface-card p-3"><div class="table-responsive"><table class="table align-middle">
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th></tr></thead>
                <tbody>${(usersRes.users || []).map(u => `<tr><td>${u.name}</td><td>${u.email}</td><td>${u.phone}</td><td><span class="chip">${u.role}</span></td><td>${u.status}</td></tr>`).join('')}</tbody>
              </table></div></div>
            </section>
          </main>
        </div>
      `;
      // Tabs
      $$('[data-tab]').forEach(a => a.addEventListener('click', (e) => {
        e.preventDefault();
        $$('[data-tab]').forEach(x => x.classList.remove('active'));
        a.classList.add('active');
        $$('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== a.dataset.tab);
      }));

      // Product form
      const openForm = $('[data-open-product-form]');
      const wrapForm = $('[data-product-form-wrap]');
      const cancelForm = $('[data-cancel-product-form]');
      const form = $('#adminProductForm');
      const titleEl = $('[data-form-title]');
      openForm.addEventListener('click', () => { wrapForm.hidden = false; form.reset(); form.querySelector('[data-product-id]').value = ''; titleEl.textContent = 'Add New Product'; });
      cancelForm.addEventListener('click', () => { wrapForm.hidden = true; });

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(form).entries());
        const id = fd.id; delete fd.id;
        fd.isFeatured = form.elements.isFeatured.checked ? 1 : 0;
        fd.isTrending = form.elements.isTrending.checked ? 1 : 0;
        fd.isLatest = form.elements.isLatest.checked ? 1 : 0;
        if (typeof fd.images === 'string') fd.images = JSON.stringify(fd.images.split(',').map(s => s.trim()).filter(Boolean));
        if (typeof fd.specifications === 'string' && fd.specifications.trim()) {
          try { JSON.parse(fd.specifications); } catch { toast('Specifications must be valid JSON', 'error'); return; }
        } else fd.specifications = '{}';
        try {
          const endpoint = id ? `/admin/products/${id}` : '/admin/products';
          const method = id ? 'PUT' : 'POST';
          await api(endpoint, { method, body: fd });
          toast(id ? 'Product updated' : 'Product added', 'success');
          renderAdmin();
        } catch (err) { toast(err.message, 'error'); }
      });

      $$('[data-edit-product]').forEach(b => b.addEventListener('click', () => {
        const p = JSON.parse(b.dataset.editProduct.replace(/&apos;/g, "'"));
        wrapForm.hidden = false;
        titleEl.textContent = `Edit: ${p.name}`;
        form.querySelector('[data-product-id]').value = p.id;
        ['name', 'brand', 'category', 'description', 'price', 'discountPrice', 'stock', 'rating'].forEach(k => { if (form.elements[k]) form.elements[k].value = p[k] ?? ''; });
        form.elements.images.value = Array.isArray(p.images) ? p.images.join(', ') : '';
        form.elements.specifications.value = JSON.stringify(p.specifications || {}, null, 2);
        form.elements.isFeatured.checked = !!p.isFeatured;
        form.elements.isTrending.checked = !!p.isTrending;
        form.elements.isLatest.checked = !!p.isLatest;
        window.scrollTo({ top: 200, behavior: 'smooth' });
      }));

      $$('[data-delete-product]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('Delete this product?')) return;
        try { await api(`/admin/products/${b.dataset.deleteProduct}`, { method: 'DELETE' }); toast('Product deleted', 'success'); renderAdmin(); }
        catch (e) { toast(e.message, 'error'); }
      }));

      $$('[data-update-order]').forEach(sel => sel.addEventListener('change', async () => {
        try { await api(`/admin/orders/${sel.dataset.updateOrder}/status`, { method: 'PATCH', body: { status: sel.value } }); toast('Order updated', 'success'); }
        catch (e) { toast(e.message, 'error'); }
      }));
    } catch (e) { toast(e.message, 'error'); }
  }

  /* ------------------ Boot ------------------ */
  async function boot() {
    renderHeader();
    renderFooter();
    bindAuthForms();

    switch (page) {
      case 'home': await renderHome(); break;
      case 'products': await renderProducts(); break;
      case 'product': await renderProduct(); break;
      case 'cart': await renderCart(); break;
      case 'wishlist': await renderWishlist(); break;
      case 'checkout': await renderCheckout(); break;
      case 'orders': await renderOrders(); break;
      case 'account': await renderAccount(); break;
      case 'admin': await renderAdmin(); break;
    }
  }

  boot().catch(err => { console.error(err); toast(err.message, 'error'); });
})();
