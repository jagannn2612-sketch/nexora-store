const db = require('./db');

const newProducts = [
  {
    name: 'Aetherium 17 Gaming Laptop',
    brand: 'Aetherium',
    category: 'Laptops',
    price: 189990,
    mrp: 219990,
    description: 'High-performance 17-inch gaming laptop powered by Intel Core i9 and NVIDIA GeForce RTX 4080 with 165Hz display.',
    specs: 'Intel Core i9 | NVIDIA GeForce RTX 4080 | 165Hz Display | RGB Backlit Keyboard',
    image: '/uploads/aetherium-17-laptop.jpg',
    stock: 8
  },
  {
    name: 'ASUS TUF Gaming F16 (Core 5)',
    brand: 'ASUS',
    category: 'Laptops',
    price: 74990,
    mrp: 89990,
    description: '16-inch WUXGA IPS gaming laptop with Intel Core 5 210H, 16GB DDR5 RAM, 512GB NVMe SSD, and RTX 3050.',
    specs: 'Intel Core 5 210H | 16GB DDR5 | 512GB PCIe NVMe | 6GB RTX 3050 | 16" WUXGA IPS',
    image: '/uploads/asus-tuf-core5.jpg',
    stock: 12
  },
  {
    name: 'ASUS TUF Gaming A15',
    brand: 'ASUS',
    category: 'Laptops',
    price: 79990,
    mrp: 94990,
    description: 'Durable gaming laptop featuring AMD Ryzen 7 7435HS, 16GB DDR5, 512GB SSD, and RTX 4050 6GB.',
    specs: 'AMD Ryzen 7 7435HS | 16GB DDR5 | 512GB SSD | RTX 4050 6GB | 15.6" FHD 144Hz',
    image: '/uploads/asus-tuf-a15.jpg',
    stock: 10
  },
  {
    name: 'ASUS TUF Gaming A16',
    brand: 'ASUS',
    category: 'Laptops',
    price: 94990,
    mrp: 109990,
    description: '16-inch Full HD gaming powerhouse with AMD Ryzen 7, GeForce RTX 4050, 32GB RAM, and 1TB SSD.',
    specs: 'AMD Ryzen 7 | GeForce RTX 4050 | 32GB RAM | 1TB SSD | 16" Full HD',
    image: '/uploads/asus-tuf-a16.jpg',
    stock: 9
  },
  {
    name: 'Samsung Galaxy S26 Ultra',
    brand: 'Samsung',
    category: 'Smartphones',
    price: 134999,
    mrp: 144999,
    description: 'Next-gen Galaxy AI flagship with built-in S Pen, pro-grade quad camera, and titanium frame.',
    specs: 'Galaxy AI | Built-in S Pen | Quad Camera System | Titanium Frame',
    image: '/uploads/samsung-s26-ultra.jpg',
    stock: 14
  },
  {
    name: 'Samsung Galaxy S25 Ultra',
    brand: 'Samsung',
    category: 'Smartphones',
    price: 119999,
    mrp: 129999,
    description: 'Flagship smartphone with S Pen, ultra-sharp AMOLED display, and pro-level photography.',
    specs: 'S Pen Included | Dynamic AMOLED 2X | 200MP Camera | 5G',
    image: '/uploads/samsung-s25-ultra.jpg',
    stock: 16
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    category: 'Smartphones',
    price: 99999,
    mrp: 119999,
    description: 'Titanium flagship with S Pen, Galaxy AI features, and 200MP quad-telephoto camera.',
    specs: 'S Pen | Titanium Frame | 200MP Camera | 5000mAh Battery',
    image: '/uploads/samsung-s24-ultra.jpg',
    stock: 18
  },
  {
    name: 'Apple iPhone 17 Pro Max',
    brand: 'Apple',
    category: 'Smartphones',
    price: 144900,
    mrp: 149900,
    description: 'Pro-level iPhone in striking Sunset Orange with triple-lens Pro camera system and Dynamic Island.',
    specs: 'A19 Pro Chip | Triple 48MP Pro Camera | Super Retina XDR | USB-C',
    image: '/uploads/iphone-17-pro.jpg',
    stock: 10
  },
  {
    name: 'Apple iPhone 17',
    brand: 'Apple',
    category: 'Smartphones',
    price: 79900,
    mrp: 84900,
    description: 'Designed for what’s next—sleek Lavender finish, dual-camera system, and all-day battery life.',
    specs: 'A19 Chip | Dual 48MP Camera | Super Retina XDR | Ceramic Shield',
    image: '/uploads/iphone-17.jpg',
    stock: 20
  }
];

const insert = db.prepare(`
  INSERT INTO products (name, brand, category, price, mrp, description, specs, image, stock)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const p of newProducts) {
  insert.run(p.name, p.brand, p.category, p.price, p.mrp, p.description, p.specs, p.image, p.stock);
}
console.log(`Added ${newProducts.length} new products!`);
