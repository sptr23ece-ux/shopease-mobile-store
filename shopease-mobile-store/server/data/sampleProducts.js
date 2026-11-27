/**
 * Seed data for the ShopEase Mobile Store.
 * A curated catalogue of smartphones and accessories used
 * to demonstrate the storefront out of the box.
 */
module.exports = [
  {
    name: 'Apple iPhone 15 Pro',
    brand: 'Apple',
    category: 'Mobile Phones',
    description:
      'Titanium design, A17 Pro chip, and a next-gen 48MP camera system. Built for creators who demand the very best.',
    specifications: {
      Display: { 'Screen Size': '6.1 inch', Type: 'Super Retina XDR', 'Refresh Rate': '120Hz' },
      Processor: { Chipset: 'Apple A17 Pro', Cores: '6-core CPU' },
      Camera: { Rear: '48MP + 12MP + 12MP', Front: '12MP TrueDepth' },
      Battery: { Capacity: '3274 mAh', 'Fast Charge': '20W' },
      Storage: { RAM: '8GB', 'Internal Storage': '256GB' }
    },
    price: 129999,
    discountPrice: 119999,
    stock: 24,
    images: [
      'https://images.unsplash.com/photo-1592286927505-1def25115558?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.8,
    reviewsCount: 214,
    isFeatured: 1,
    isTrending: 1,
    isLatest: 1
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    category: 'Mobile Phones',
    description:
      'AI-powered flagship with a stunning Dynamic AMOLED 2X display, S Pen support, and a 200MP camera.',
    specifications: {
      Display: { 'Screen Size': '6.8 inch', Type: 'Dynamic AMOLED 2X', 'Refresh Rate': '120Hz' },
      Processor: { Chipset: 'Snapdragon 8 Gen 3', Cores: 'Octa-core' },
      Camera: { Rear: '200MP + 50MP + 12MP + 10MP', Front: '12MP' },
      Battery: { Capacity: '5000 mAh', 'Fast Charge': '45W' },
      Storage: { RAM: '12GB', 'Internal Storage': '512GB' }
    },
    price: 134999,
    discountPrice: 124999,
    stock: 18,
    images: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.7,
    reviewsCount: 189,
    isFeatured: 1,
    isTrending: 1,
    isLatest: 1
  },
  {
    name: 'OnePlus 12',
    brand: 'OnePlus',
    category: 'Mobile Phones',
    description:
      'Blazing-fast Snapdragon 8 Gen 3, 100W SUPERVOOC charging, and Hasselblad-tuned optics.',
    specifications: {
      Display: { 'Screen Size': '6.82 inch', Type: 'LTPO AMOLED', 'Refresh Rate': '120Hz' },
      Processor: { Chipset: 'Snapdragon 8 Gen 3' },
      Camera: { Rear: '50MP + 64MP + 48MP', Front: '32MP' },
      Battery: { Capacity: '5400 mAh', 'Fast Charge': '100W' },
      Storage: { RAM: '12GB', 'Internal Storage': '256GB' }
    },
    price: 64999,
    discountPrice: 59999,
    stock: 30,
    images: [
      'https://images.unsplash.com/photo-1616348436168-de43ad0db179?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.6,
    reviewsCount: 142,
    isFeatured: 1,
    isTrending: 1,
    isLatest: 1
  },
  {
    name: 'Google Pixel 8 Pro',
    brand: 'Google',
    category: 'Mobile Phones',
    description:
      'Pure Android experience with Google Tensor G3, AI photography, and 7 years of updates.',
    specifications: {
      Display: { 'Screen Size': '6.7 inch', Type: 'LTPO OLED', 'Refresh Rate': '120Hz' },
      Processor: { Chipset: 'Google Tensor G3' },
      Camera: { Rear: '50MP + 48MP + 48MP', Front: '10.5MP' },
      Battery: { Capacity: '5050 mAh', 'Fast Charge': '30W' },
      Storage: { RAM: '12GB', 'Internal Storage': '256GB' }
    },
    price: 106999,
    discountPrice: 99999,
    stock: 15,
    images: [
      'https://images.unsplash.com/photo-1598965402089-897c69f7c3b6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.5,
    reviewsCount: 98,
    isFeatured: 1,
    isTrending: 0,
    isLatest: 1
  },
  {
    name: 'Xiaomi 14',
    brand: 'Xiaomi',
    category: 'Mobile Phones',
    description:
      'Value-packed flagship with Leica optics, 120Hz display, and powerful daily performance.',
    specifications: {
      Display: { 'Screen Size': '6.36 inch', Type: 'LTPO OLED', 'Refresh Rate': '120Hz' },
      Processor: { Chipset: 'Snapdragon 8 Gen 3' },
      Camera: { Rear: '50MP + 50MP + 50MP', Front: '32MP' },
      Battery: { Capacity: '4610 mAh', 'Fast Charge': '90W' },
      Storage: { RAM: '12GB', 'Internal Storage': '512GB' }
    },
    price: 69999,
    discountPrice: 62999,
    stock: 22,
    images: [
      'https://images.unsplash.com/photo-1567581935884-3349723552ca?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.5,
    reviewsCount: 84,
    isFeatured: 1,
    isTrending: 1,
    isLatest: 1
  },
  {
    name: 'Vivo V30 Pro',
    brand: 'Vivo',
    category: 'Mobile Phones',
    description:
      'ZEISS-powered portraits, elegant slim design, and reliable all-day battery life.',
    specifications: {
      Display: { 'Screen Size': '6.78 inch', Type: 'AMOLED', 'Refresh Rate': '120Hz' },
      Processor: { Chipset: 'Dimensity 8200' },
      Camera: { Rear: '50MP + 50MP + 50MP', Front: '50MP' },
      Battery: { Capacity: '5000 mAh', 'Fast Charge': '80W' },
      Storage: { RAM: '12GB', 'Internal Storage': '256GB' }
    },
    price: 44999,
    discountPrice: 41999,
    stock: 26,
    images: [
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.4,
    reviewsCount: 66,
    isFeatured: 0,
    isTrending: 1,
    isLatest: 1
  },
  {
    name: 'Oppo Reno 11 Pro',
    brand: 'Oppo',
    category: 'Mobile Phones',
    description:
      'Stylish design with a bright AMOLED, SUPERVOOC charging, and portrait-friendly cameras.',
    specifications: {
      Display: { 'Screen Size': '6.7 inch', Type: 'AMOLED', 'Refresh Rate': '120Hz' },
      Processor: { Chipset: 'Snapdragon 8+ Gen 1' },
      Camera: { Rear: '50MP + 32MP + 8MP', Front: '32MP' },
      Battery: { Capacity: '4600 mAh', 'Fast Charge': '80W' },
      Storage: { RAM: '12GB', 'Internal Storage': '256GB' }
    },
    price: 42999,
    discountPrice: 38999,
    stock: 20,
    images: [
      'https://images.unsplash.com/photo-1620038290715-0c9d5cb79939?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.3,
    reviewsCount: 61,
    isFeatured: 0,
    isTrending: 1,
    isLatest: 0
  },
  {
    name: 'Realme 12 Pro+',
    brand: 'Realme',
    category: 'Mobile Phones',
    description:
      'Feature-rich mid-range phone with a periscope zoom camera and smooth 120Hz display.',
    specifications: {
      Display: { 'Screen Size': '6.7 inch', Type: 'AMOLED', 'Refresh Rate': '120Hz' },
      Processor: { Chipset: 'Snapdragon 7s Gen 2' },
      Camera: { Rear: '50MP + 64MP + 8MP', Front: '32MP' },
      Battery: { Capacity: '5000 mAh', 'Fast Charge': '67W' },
      Storage: { RAM: '8GB', 'Internal Storage': '256GB' }
    },
    price: 31999,
    discountPrice: 27999,
    stock: 32,
    images: [
      'https://images.unsplash.com/photo-1585060544812-6b45742d762f?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.2,
    reviewsCount: 44,
    isFeatured: 0,
    isTrending: 0,
    isLatest: 1
  },
  {
    name: 'Nothing Phone (2)',
    brand: 'Nothing',
    category: 'Mobile Phones',
    description:
      'Iconic Glyph interface, transparent design, and clean Nothing OS built on Android 14.',
    specifications: {
      Display: { 'Screen Size': '6.7 inch', Type: 'LTPO OLED', 'Refresh Rate': '120Hz' },
      Processor: { Chipset: 'Snapdragon 8+ Gen 1' },
      Camera: { Rear: '50MP + 50MP', Front: '32MP' },
      Battery: { Capacity: '4700 mAh', 'Fast Charge': '45W' },
      Storage: { RAM: '12GB', 'Internal Storage': '256GB' }
    },
    price: 44999,
    discountPrice: 39999,
    stock: 17,
    images: [
      'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.4,
    reviewsCount: 73,
    isFeatured: 1,
    isTrending: 1,
    isLatest: 1
  },
  {
    name: 'Motorola Edge 50 Pro',
    brand: 'Motorola',
    category: 'Mobile Phones',
    description:
      'Curved pOLED display, 125W TurboPower charging, and Pantone-validated camera colours.',
    specifications: {
      Display: { 'Screen Size': '6.7 inch', Type: 'Curved pOLED', 'Refresh Rate': '144Hz' },
      Processor: { Chipset: 'Snapdragon 7 Gen 3' },
      Camera: { Rear: '50MP + 13MP + 10MP', Front: '50MP' },
      Battery: { Capacity: '4500 mAh', 'Fast Charge': '125W' },
      Storage: { RAM: '12GB', 'Internal Storage': '256GB' }
    },
    price: 35999,
    discountPrice: 31999,
    stock: 28,
    images: [
      'https://images.unsplash.com/photo-1533228876829-65c94e7b5025?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.3,
    reviewsCount: 52,
    isFeatured: 0,
    isTrending: 1,
    isLatest: 1
  },
  {
    name: 'Apple AirPods Pro (2nd Gen)',
    brand: 'Apple',
    category: 'Accessories',
    description:
      'Active Noise Cancellation, Adaptive Audio, and a MagSafe charging case with USB-C.',
    specifications: {
      Audio: { Driver: 'Custom high-excursion', ANC: 'Yes' },
      Battery: { 'Playback (with case)': 'Up to 30 hours' },
      Connectivity: { Bluetooth: '5.3' }
    },
    price: 26900,
    discountPrice: 21999,
    stock: 55,
    images: [
      'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.7,
    reviewsCount: 156,
    isFeatured: 1,
    isTrending: 1,
    isLatest: 1
  },
  {
    name: 'Samsung Galaxy Buds 2 Pro',
    brand: 'Samsung',
    category: 'Accessories',
    description:
      'Hi-Fi 24-bit audio, intelligent ANC, and a comfortable ergonomic fit.',
    specifications: {
      Audio: { Driver: 'Dual-way custom coaxial', ANC: 'Intelligent ANC' },
      Battery: { 'Playback (with case)': 'Up to 29 hours' },
      Connectivity: { Bluetooth: '5.3' }
    },
    price: 17999,
    discountPrice: 12999,
    stock: 70,
    images: [
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.5,
    reviewsCount: 89,
    isFeatured: 0,
    isTrending: 1,
    isLatest: 1
  },
  {
    name: '65W GaN Fast Charger',
    brand: 'ShopEase',
    category: 'Accessories',
    description:
      'Compact GaN charger with USB-C PD 3.0. Charges phones, tablets, and laptops in minutes.',
    specifications: {
      Power: { Output: '65W', Ports: '1 x USB-C' },
      Safety: { Protection: 'Over-voltage, short-circuit' }
    },
    price: 2499,
    discountPrice: 1799,
    stock: 130,
    images: [
      'https://images.unsplash.com/photo-1586793907310-e553ca2e4ce4?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.2,
    reviewsCount: 34,
    isFeatured: 0,
    isTrending: 1,
    isLatest: 1
  },
  {
    name: 'MagSafe Wireless Charger',
    brand: 'ShopEase',
    category: 'Accessories',
    description:
      'Snap-on 15W magnetic wireless charger for compatible iPhone and Android devices.',
    specifications: {
      Power: { Output: '15W' },
      Compatibility: { Type: 'Qi + MagSafe' }
    },
    price: 3999,
    discountPrice: 2799,
    stock: 90,
    images: [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.3,
    reviewsCount: 41,
    isFeatured: 0,
    isTrending: 0,
    isLatest: 1
  },
  {
    name: 'Premium Leather Phone Case',
    brand: 'ShopEase',
    category: 'Accessories',
    description:
      'Handcrafted full-grain leather case with soft microfiber lining and precise cutouts.',
    specifications: {
      Material: { Outer: 'Full-grain leather', Inner: 'Microfiber' },
      Fit: { Type: 'Slim' }
    },
    price: 1499,
    discountPrice: 999,
    stock: 200,
    images: [
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1200&q=80'
    ],
    rating: 4.1,
    reviewsCount: 27,
    isFeatured: 0,
    isTrending: 0,
    isLatest: 0
  }
];
