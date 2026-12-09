const db = require('./db');

const products = [
  {
    name: 'Noise Buds N2 Pro',
    brand: 'Noise',
    category: 'Earbuds',
    price: 1799,
    mrp: 3999,
    description: 'Metallic finish true wireless earbuds with up to 32dB Active Noise Cancellation and 70 hours total playtime.',
    specs: 'Up to 32dB ANC | 70 Hrs Playtime | Instacharge (10 min = 200 min) | Bluetooth v6.0 | Metallic Finish',
    image: '/uploads/noise-buds-n2-pro.jpg',
    stock: 30
  },
  {
    name: 'Samsung Galaxy Buds4 Pro',
    brand: 'Samsung',
    category: 'Earbuds',
    price: 17399,
    mrp: 29999,
    description: 'Flagship Hi-Fi audio earbuds with Adaptive ANC 2.0, 2-way speakers, and IP57 water resistance.',
    specs: 'Hi-Fi Audio | Adaptive ANC 2.0 | 2-Way Speaker | IP57 Water Resistant | Black & White',
    image: '/uploads/samsung-galaxy-buds4-pro.jpg',
    stock: 15
  },
  {
    name: 'Noise Alt Buds (S)',
    brand: 'Noise',
    category: 'Earbuds',
    price: 1499,
    mrp: 1899,
    description: 'Compact true wireless earbuds with Quad Mic ENC, Dual Pairing, and 45 hours of playtime.',
    specs: '45 Hrs Playtime | Quad Mic ENC | App Support | Instacharge | Dual Pairing',
    image: '/uploads/noise-alt-buds-s.jpg',
    stock: 40
  },
  {
    name: 'Noise Alt Buds',
    brand: 'Noise',
    category: 'Earbuds',
    price: 1699,
    mrp: 3499,
    description: 'Hear everything, block everything with 35dB ANC, AI Spatial Audio, and IPX5 water resistance.',
    specs: '35dB ANC | AI Spatial Audio | 45H Playtime | Dual Pairing | BT v6.0 | IPX5',
    image: '/uploads/noise-alt-buds.jpg',
    stock: 25
  },
  {
    name: 'Noise Air Buds',
    brand: 'Noise',
    category: 'Earbuds',
    price: 1599,
    mrp: 2999,
    description: 'Pure sound with zero distractions—rich bass, up to 30 hours playtime, and Bluetooth 5.3.',
    specs: 'Rich Bass | Up to 30H Playtime | Bluetooth 5.3 | Lightweight Ergonomic Fit',
    image: '/uploads/noise-air-buds.jpg',
    stock: 35
  },
  {
    name: 'Samsung Galaxy Buds Core',
    brand: 'Samsung',
    category: 'Earbuds',
    price: 4999,
    mrp: 6999,
    description: 'Core fit with powerful sound, Active Noise Cancellation, and up to 35 hours continuous music play.',
    specs: 'Active Noise Cancellation | Bluetooth 5.4 | Up to 35 Hrs Playtime | Sweat & Splash Resistant',
    image: '/uploads/samsung-galaxy-buds-core.jpg',
    stock: 20
  },
  {
    name: 'boAt Open-Ear Clip Buds',
    brand: 'boAt',
    category: 'Earbuds',
    price: 2299,
    mrp: 4499,
    description: 'Ergonomic open-ear clip-on wireless earbuds with metallic silver finish and LED battery indicator case.',
    specs: 'Open-Ear Clip Design | Metallic Finish | Fast Charging Case | All-Day Comfort',
    image: '/uploads/boat-open-ear-buds.jpg',
    stock: 22
  },
  {
    name: 'boAt Airdopes 161',
    brand: 'boAt',
    category: 'Earbuds',
    price: 1199,
    mrp: 2490,
    description: 'Iconic transparent-stem design with 10mm drivers, ASAP Charge, 40H playtime, and IPX5 resistance.',
    specs: '10mm Driver | ASAP Charge | 40H Playtime | Touch Controls | BT 5.1 | IPX5',
    image: '/uploads/boat-airdopes-161.jpg',
    stock: 50
  },
  {
    name: 'boAt Airdopes Transparent Lid',
    brand: 'boAt',
    category: 'Earbuds',
    price: 1399,
    mrp: 2990,
    description: 'Sleek compact earbuds with a transparent lid case, 20H playtime, and crystal clear HD calls.',
    specs: 'Transparent Lid | Up to 20H Playtime | Quick Charge | HD Calls | IPX4',
    image: '/uploads/boat-airdopes-transparent.jpg',
    stock: 30
  },
  {
    name: 'boAt Airdopes 501 ANC',
    brand: 'boAt',
    category: 'Earbuds',
    price: 2499,
    mrp: 4990,
    description: 'Active Noise Cancellation earbuds with 500mAh battery, 28 hours playback, and Bluetooth v5.2.',
    specs: 'Noise Cancellation | Bluetooth v5.2 | 500mAh Battery | Up to 28H Playback',
    image: '/uploads/boat-airdopes-501-anc.jpg',
    stock: 18
  },
  {
    name: 'Noise ColorFit Pulse Buzz',
    brand: 'Noise',
    category: 'Smartwatches',
    price: 2499,
    mrp: 4999,
    description: 'Bluetooth calling smartwatch with vibrant display, health tracking, and sleek strap.',
    specs: 'Bluetooth Calling | Health & SpO2 Tracking | Multiple Watch Faces | Long Battery',
    image: '/uploads/noise-colorfit-pulse-buzz.jpg',
    stock: 25
  },
  {
    name: 'Samsung Galaxy Fit3',
    brand: 'Samsung',
    category: 'Smartwatches',
    price: 4499,
    mrp: 5999,
    description: 'More than just a fitness tracker—AMOLED display, heart rate, sleep tracking, and long battery life.',
    specs: 'Fitness Tracking | Heart Rate Monitoring | Sleep Tracking | Long Battery Life',
    image: '/uploads/samsung-galaxy-fit3.jpg',
    stock: 20
  },
  {
    name: 'Samsung Galaxy Watch 9',
    brand: 'Samsung',
    category: 'Smartwatches',
    price: 29999,
    mrp: 34999,
    description: '1.4" AMOLED display with premium metal frame, advanced health sensors, 100+ sports modes, and 5ATM.',
    specs: '1.4" AMOLED | Premium Metal Frame | 100+ Sports Modes | 5ATM Water Resistant',
    image: '/uploads/samsung-galaxy-watch-9.jpg',
    stock: 10
  },
  {
    name: 'Samsung Galaxy Watch 8',
    brand: 'Samsung',
    category: 'Smartwatches',
    price: 24999,
    mrp: 29999,
    description: 'Smarter insights every day with heart rate monitoring, fitness tracker, sleep coaching, and Energy Score.',
    specs: 'Heart Rate Monitoring | Fitness Tracker | Sleep Coaching | Energy Score',
    image: '/uploads/samsung-galaxy-watch-8.jpg',
    stock: 12
  }
];

const count = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO products (name, brand, category, price, mrp, description, specs, image, stock)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of products) {
    insert.run(p.name, p.brand, p.category, p.price, p.mrp, p.description, p.specs, p.image, p.stock);
  }
  console.log(`Seeded ${products.length} Nexora products!`);
} else {
  console.log(`Database already has ${count} products.`);
}
