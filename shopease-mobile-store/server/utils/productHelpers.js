function parseJson(value, fallback) {
  if (!value) {
    return fallback;
  }

  if (typeof value === 'object') {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return fallback;
  }
}

function normalizeProduct(row) {
  if (!row) {
    return null;
  }

  return {
    ...row,
    images: parseJson(row.images, []),
    specifications: parseJson(row.specifications, {}),
    isFeatured: Boolean(row.isFeatured),
    isTrending: Boolean(row.isTrending),
    isLatest: Boolean(row.isLatest)
  };
}

function normalizeOrder(row) {
  if (!row) {
    return null;
  }

  return {
    ...row,
    address: parseJson(row.address, {}),
    items: parseJson(row.items, [])
  };
}

function getUnitPrice(product) {
  return product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;
}

function calculatePricing(items) {
  const subtotal = items.reduce((sum, item) => sum + getUnitPrice(item) * item.quantity, 0);
  const taxAmount = Number((subtotal * 0.05).toFixed(2));
  const deliveryCharge = subtotal >= 50000 || subtotal === 0 ? 0 : 99;
  const totalAmount = Number((subtotal + taxAmount + deliveryCharge).toFixed(2));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    taxAmount,
    deliveryCharge,
    totalAmount
  };
}

function buildProductQuery(query = {}) {
  const conditions = ['1 = 1'];
  const params = [];

  if (query.search) {
    conditions.push('(name LIKE ? OR brand LIKE ? OR category LIKE ?)');
    const term = `%${query.search}%`;
    params.push(term, term, term);
  }

  if (query.brand) {
    conditions.push('brand = ?');
    params.push(query.brand);
  }

  if (query.category) {
    conditions.push('category = ?');
    params.push(query.category);
  }

  if (query.minPrice) {
    conditions.push('COALESCE(discountPrice, price) >= ?');
    params.push(Number(query.minPrice));
  }

  if (query.maxPrice) {
    conditions.push('COALESCE(discountPrice, price) <= ?');
    params.push(Number(query.maxPrice));
  }

  if (query.rating) {
    conditions.push('rating >= ?');
    params.push(Number(query.rating));
  }

  if (query.featured) {
    conditions.push('isFeatured = 1');
  }

  if (query.trending) {
    conditions.push('isTrending = 1');
  }

  if (query.latest) {
    conditions.push('isLatest = 1');
  }

  if (query.ram) {
    conditions.push("json_extract(specifications, '$.Storage.RAM') = ?");
    params.push(query.ram);
  }

  if (query.storage) {
    conditions.push("json_extract(specifications, '$.Storage.\'Internal Storage\'') = ?");
    params.push(query.storage);
  }

  let orderBy = 'createdAt DESC';
  if (query.sort === 'price_asc') {
    orderBy = 'COALESCE(discountPrice, price) ASC';
  } else if (query.sort === 'price_desc') {
    orderBy = 'COALESCE(discountPrice, price) DESC';
  } else if (query.sort === 'newest') {
    orderBy = 'createdAt DESC';
  } else if (query.sort === 'rating') {
    orderBy = 'rating DESC';
  } else if (query.sort === 'best_selling') {
    orderBy = 'reviewsCount DESC, rating DESC';
  }

  const limit = Math.min(Number(query.limit || 12), 60);
  const page = Math.max(Number(query.page || 1), 1);
  const offset = (page - 1) * limit;

  return {
    whereSql: conditions.join(' AND '),
    params,
    orderBy,
    limit,
    offset,
    page
  };
}

module.exports = {
  parseJson,
  normalizeProduct,
  normalizeOrder,
  getUnitPrice,
  calculatePricing,
  buildProductQuery
};