'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Package, ShoppingBag, Users, IndianRupee, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { API_URL } from '../../context/StoreContext';

export default function AdminPage() {
  const [adminToken, setAdminToken] = useState(null);
  const [email, setEmail] = useState('admin@nexora.in');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('products');

  const [newProd, setNewProd] = useState({
    name: '',
    brand: 'Noise',
    category: 'Earbuds',
    price: '',
    mrp: '',
    description: '',
    specs: '',
    stock: '25'
  });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('nexora_admin_token');
    if (saved) setAdminToken(saved);
  }, []);

  useEffect(() => {
    if (!adminToken) return;
    fetchDashboard();
  }, [adminToken]);

  const fetchDashboard = async () => {
    const headers = { Authorization: `Bearer ${adminToken}` };
    const [sRes, pRes, oRes] = await Promise.all([
      fetch(`${API_URL}/api/admin/stats`, { headers }),
      fetch(`${API_URL}/api/products`),
      fetch(`${API_URL}/api/admin/orders`, { headers })
    ]);
    if (sRes.ok) setStats(await sRes.json());
    if (pRes.ok) setProducts(await pRes.json());
    if (oRes.ok) setOrders(await oRes.json());
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const res = await fetch(`${API_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Login failed');
    } else {
      localStorage.setItem('nexora_admin_token', data.token);
      setAdminToken(data.token);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(newProd).forEach(([k, v]) => formData.append(k, v));
    if (imageFile) formData.append('imageFile', imageFile);

    const res = await fetch(`${API_URL}/api/admin/products`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: formData
    });
    if (res.ok) {
      setNewProd({ name: '', brand: 'Noise', category: 'Earbuds', price: '', mrp: '', description: '', specs: '', stock: '25' });
      setImageFile(null);
      fetchDashboard();
    }
  };

  const handleDeleteProduct = async (id) => {
    await fetch(`${API_URL}/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    fetchDashboard();
  };

  const handleStatusChange = async (orderId, status) => {
    await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ status })
    });
    fetchDashboard();
  };

  if (!adminToken) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl space-y-4"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-accent" />
            <h1 className="text-xl font-bold">Nexora Admin Panel</h1>
          </div>
          {error && <p className="text-xs text-rose-500 bg-rose-500/10 p-2 rounded-lg">{error}</p>}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin Email"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin Password"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-accent text-white font-semibold">
            Sign In to Admin
          </button>
          <Link href="/" className="block text-center text-xs text-slate-500 hover:text-accent">
            ← Back to Store
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 rounded-full border border-slate-200 dark:border-slate-800 hover:border-accent">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-2xl font-extrabold">Nexora Admin Dashboard</h1>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('nexora_admin_token');
            setAdminToken(null);
          }}
          className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:text-rose-500"
        >
          Logout
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <Package className="w-5 h-5 text-accent mb-2" />
            <p className="text-xs text-slate-500">Total Products</p>
            <p className="text-2xl font-bold">{stats.totalProducts}</p>
          </div>
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <ShoppingBag className="w-5 h-5 text-accent mb-2" />
            <p className="text-xs text-slate-500">Total Orders</p>
            <p className="text-2xl font-bold">{stats.totalOrders}</p>
          </div>
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <Users className="w-5 h-5 text-accent mb-2" />
            <p className="text-xs text-slate-500">Verified Users</p>
            <p className="text-2xl font-bold">{stats.totalUsers}</p>
          </div>
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <IndianRupee className="w-5 h-5 text-accent mb-2" />
            <p className="text-xs text-slate-500">Total Revenue</p>
            <p className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString('en-IN')}</p>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => setTab('products')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'products' ? 'bg-accent text-white' : 'bg-slate-200 dark:bg-slate-800'}`}
        >
          Products ({products.length})
        </button>
        <button
          onClick={() => setTab('orders')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'orders' ? 'bg-accent text-white' : 'bg-slate-200 dark:bg-slate-800'}`}
        >
          Orders ({orders.length})
        </button>
      </div>

      {tab === 'products' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form
            onSubmit={handleAddProduct}
            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 h-fit"
          >
            <h2 className="font-bold flex items-center gap-2">
              <Plus className="w-4 h-4 text-accent" /> Add New Product
            </h2>
            <input
              type="text"
              required
              placeholder="Product Name"
              value={newProd.name}
              onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Brand (e.g. Noise)"
                value={newProd.brand}
                onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <select
                value={newProd.category}
                onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="Earbuds">Earbuds</option>
                <option value="Smartwatches">Smartwatches</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                placeholder="Price (₹)"
                value={newProd.price}
                onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <input
                type="number"
                placeholder="MRP (₹)"
                value={newProd.mrp}
                onChange={(e) => setNewProd({ ...newProd, mrp: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Short Description"
              value={newProd.description}
              onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="text"
              placeholder="Specs (separated by |)"
              value={newProd.specs}
              onChange={(e) => setNewProd({ ...newProd, specs: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="file"
              accept="image/*"
              required
              onChange={(e) => setImageFile(e.target.files[0])}
              className="w-full text-xs"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-accent text-white font-semibold text-sm">
              Upload Product
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-4 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img src={`${API_URL}${p.image}`} alt={p.name} className="w-14 h-14 rounded-lg object-cover" />
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm truncate">{p.name}</h4>
                    <p className="text-xs text-slate-500">
                      {p.brand} • {p.category} • ₹{p.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteProduct(p.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-slate-500">No orders yet.</p>
          ) : (
            orders.map((o) => (
              <div
                key={o.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="font-bold">
                    Order #{o.id} — {o.customer_name} ({o.district}, TN - {o.pincode})
                  </p>
                  <p className="text-xs text-slate-500">
                    {o.user_email} • {o.phone} • ₹{o.total_amount.toLocaleString('en-IN')}
                  </p>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => handleStatusChange(o.id, e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                >
                  {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
