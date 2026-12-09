require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { Resend } = require('resend');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'nexora_secret_key';

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `product_${Date.now()}_${Math.round(Math.random() * 1e6)}${ext}`);
  }
});
const upload = multer({ storage });

// Disposable email domains to block fake signups
const DISPOSABLE_DOMAINS = new Set([
  'tempmail.com', 'throwaway.email', 'guerrillamail.com', 'mailinator.com',
  '10minutemail.com', 'yopmail.com', 'trashmail.com', 'fakeinbox.com',
  'temp-mail.org', 'getnada.com', 'sharklasers.com'
]);

const TAMIL_NADU_DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri',
  'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram', 'Kanyakumari', 'Karur',
  'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal',
  'Nilgiris', 'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem',
  'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli',
  'Tirunelveli', 'Tirupattur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai',
  'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar'
];

// Auth middlewares
function authenticateUser(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please sign in with your verified email first.' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
}

function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access only.' });
    }
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired admin token.' });
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', store: 'Nexora', shipping: 'Tamil Nadu Only' });
});

// ==================== PRODUCTS ====================
app.get('/api/products', (req, res) => {
  const { category, brand, search, minPrice, maxPrice } = req.query;
  let query = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (category && category !== 'All') {
    query += ' AND category = ?';
    params.push(category);
  }
  if (brand && brand !== 'All') {
    query += ' AND brand = ?';
    params.push(brand);
  }
  if (search) {
    query += ' AND (name LIKE ? OR brand LIKE ? OR description LIKE ? OR specs LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term, term);
  }
  if (minPrice) {
    query += ' AND price >= ?';
    params.push(Number(minPrice));
  }
  if (maxPrice) {
    query += ' AND price <= ?';
    params.push(Number(maxPrice));
  }

  query += ' ORDER BY id DESC';
  const products = db.prepare(query).all(...params);
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// ==================== USER EMAIL OTP AUTH ====================
app.post('/api/auth/send-otp', async (req, res) => {
  const { email, name } = req.body;
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Valid email is required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    return res.status(400).json({ error: 'Invalid email format. Please enter a real email.' });
  }

  const domain = cleanEmail.split('@')[1];
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return res.status(400).json({ error: 'Temporary or fake email addresses are not allowed.' });
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  db.prepare('DELETE FROM otps WHERE email = ?').run(cleanEmail);
  db.prepare('INSERT INTO otps (email, code, expires_at) VALUES (?, ?, ?)').run(cleanEmail, code, expiresAt);

  if (name) {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (!existing) {
      db.prepare('INSERT INTO users (email, name, is_verified) VALUES (?, ?, 0)').run(cleanEmail, name.trim());
    }
  }

  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (apiKey && !apiKey.includes('paste_your')) {
    try {
      const resend = new Resend(apiKey);
      const { error } = await resend.emails.send({
        from: process.env.FROM_EMAIL || 'Nexora <onboarding@resend.dev>',
        to: cleanEmail,
        subject: 'Your Nexora Verification Code',
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
            <h2 style="margin: 0 0 12px; color: #111827;">Welcome to Nexora ⚡</h2>
            <p style="color: #4b5563; font-size: 15px;">Use this 6-digit code to verify your email and start shopping:</p>
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 16px; background: #f3f4f6; border-radius: 8px; margin: 20px 0; color: #111827;">
              ${code}
            </div>
            <p style="color: #6b7280; font-size: 13px;">This code expires in 10 minutes.</p>
          </div>
        `
      });
      if (error) {
        console.error('Resend error:', error);
        return res.status(500).json({ error: 'Failed to send OTP email. Check your Resend API key or recipient.' });
      }
      return res.json({ message: 'OTP sent to your email!', devMode: false });
    } catch (err) {
      console.error('Resend exception:', err);
      return res.status(500).json({ error: 'Email service error.' });
    }
  } else {
    // Dev fallback when RESEND_API_KEY is not yet pasted in .env
    console.log(`[DEV OTP] Email: ${cleanEmail} | Code: ${code}`);
    return res.json({
      message: 'OTP generated (Dev Mode: paste your Resend API key in backend/.env for real emails).',
      devMode: true,
      devCode: code
    });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { email, code, name } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: 'Email and OTP code are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const record = db.prepare('SELECT * FROM otps WHERE email = ? ORDER BY id DESC LIMIT 1').get(cleanEmail);

  if (!record) {
    return res.status(400).json({ error: 'No OTP found for this email. Please request a new one.' });
  }
  if (Date.now() > record.expires_at) {
    return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
  }
  if (record.code !== String(code).trim()) {
    return res.status(400).json({ error: 'Incorrect OTP code.' });
  }

  db.prepare('DELETE FROM otps WHERE email = ?').run(cleanEmail);

  let user = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
  if (!user) {
    const result = db.prepare('INSERT INTO users (email, name, is_verified) VALUES (?, ?, 1)').run(cleanEmail, name ? name.trim() : cleanEmail.split('@')[0]);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  } else {
    db.prepare('UPDATE users SET is_verified = 1, name = COALESCE(?, name) WHERE id = ?').run(name ? name.trim() : null, user.id);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  }

  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: 'user' }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, is_verified: true } });
});

// ==================== ORDERS (TAMIL NADU ONLY) ====================
app.get('/api/districts', (req, res) => {
  res.json(TAMIL_NADU_DISTRICTS);
});

app.post('/api/orders', authenticateUser, (req, res) => {
  const { customer_name, phone, address, city, district, pincode, items } = req.body;

  if (!customer_name || !phone || !address || !city || !district || !pincode || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'All shipping fields and cart items are required.' });
  }

  if (!TAMIL_NADU_DISTRICTS.includes(district)) {
    return res.status(400).json({ error: 'Sorry, Nexora currently ships only within Tamil Nadu.' });
  }

  const cleanPhone = String(phone).trim();
  if (!/^[6-9]\d{9}$/.test(cleanPhone) || /^(\d)\1{9}$/.test(cleanPhone) || cleanPhone === '9876543210') {
    return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
  }

  if (!/^6\d{5}$/.test(String(pincode).trim())) {
    return res.status(400).json({ error: 'Please enter a valid 6-digit Tamil Nadu pincode (starts with 6).' });
  }

  let totalAmount = 0;
  const verifiedItems = [];

  for (const item of items) {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.id);
    if (!product) {
      return res.status(400).json({ error: `Product ID ${item.id} not found.` });
    }
    const qty = Math.max(1, Number(item.quantity) || 1);
    totalAmount += product.price * qty;
    verifiedItems.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
      image: product.image
    });
  }

  const result = db.prepare(`
    INSERT INTO orders (user_id, user_email, customer_name, phone, address, city, district, pincode, items_json, total_amount, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
  `).run(
    req.user.id,
    req.user.email,
    customer_name.trim(),
    String(phone).trim(),
    address.trim(),
    city.trim(),
    district,
    String(pincode).trim(),
    JSON.stringify(verifiedItems),
    totalAmount
  );

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(order);
});

app.get('/api/orders/my', authenticateUser, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders WHERE user_email = ? ORDER BY id DESC').all(req.user.email);
  res.json(orders);
});

// ==================== ADMIN PANEL API ====================
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@nexora.in';
  const adminPass = process.env.ADMIN_PASSWORD || 'nexora_admin_123';

  if (email === adminEmail && password === adminPass) {
    const token = jwt.sign({ email: adminEmail, role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
    return res.json({ token, admin: { email: adminEmail } });
  }
  return res.status(401).json({ error: 'Invalid admin credentials.' });
});

app.get('/api/admin/stats', authenticateAdmin, (req, res) => {
  const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users WHERE is_verified = 1').get().count;
  const revenueRow = db.prepare('SELECT COALESCE(SUM(total_amount), 0) as total FROM orders').get();
  res.json({
    totalProducts,
    totalOrders,
    totalUsers,
    totalRevenue: revenueRow.total
  });
});

app.post('/api/admin/products', authenticateAdmin, upload.single('imageFile'), (req, res) => {
  const { name, brand, category, price, mrp, description, specs, stock, imageUrl } = req.body;
  if (!name || !brand || !category || !price) {
    return res.status(400).json({ error: 'Name, brand, category, and price are required.' });
  }

  let finalImage = imageUrl || '';
  if (req.file) {
    finalImage = `/uploads/${req.file.filename}`;
  }
  if (!finalImage) {
    return res.status(400).json({ error: 'Product image is required.' });
  }

  const numPrice = Number(price);
  const numMrp = Number(mrp) || Math.round(numPrice * 1.25);

  const result = db.prepare(`
    INSERT INTO products (name, brand, category, price, mrp, description, specs, image, stock)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    name.trim(),
    brand.trim(),
    category.trim(),
    numPrice,
    numMrp,
    (description || '').trim(),
    (specs || '').trim(),
    finalImage,
    Number(stock) || 25
  );

  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(created);
});

app.put('/api/admin/products/:id', authenticateAdmin, (req, res) => {
  const { name, brand, category, price, mrp, description, specs, stock } = req.body;
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  db.prepare(`
    UPDATE products
    SET name = ?, brand = ?, category = ?, price = ?, mrp = ?, description = ?, specs = ?, stock = ?
    WHERE id = ?
  `).run(
    name ?? existing.name,
    brand ?? existing.brand,
    category ?? existing.category,
    price !== undefined ? Number(price) : existing.price,
    mrp !== undefined ? Number(mrp) : existing.mrp,
    description ?? existing.description,
    specs ?? existing.specs,
    stock !== undefined ? Number(stock) : existing.stock,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(updated);
});

app.delete('/api/admin/products/:id', authenticateAdmin, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

app.get('/api/admin/orders', authenticateAdmin, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  res.json(orders);
});

app.patch('/api/admin/orders/:id/status', authenticateAdmin, (req, res) => {
  const { status } = req.body;
  const valid = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  if (!valid.includes(status)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json(updated);
});

app.listen(PORT, () => {
  console.log(`Nexora backend running on http://localhost:${PORT}`);
});
