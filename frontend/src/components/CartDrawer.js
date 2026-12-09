'use client';
import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, Truck, CheckCircle } from 'lucide-react';
import { useStore, API_URL } from '../context/StoreContext';

export default function CartDrawer() {
  const { cart, cartTotal, cartOpen, setCartOpen, updateQuantity, clearCart, token, user } = useStore();
  const [districts, setDistricts] = useState([]);
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    address: '',
    city: '',
    district: 'Chennai',
    pincode: ''
  });

  useEffect(() => {
    fetch(`${API_URL}/api/districts`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setDistricts(data);
      })
      .catch(() => {});

    const savedAddr = localStorage.getItem('nexora_saved_address');
    if (savedAddr) {
      try {
        setForm(JSON.parse(savedAddr));
      } catch {}
    }
  }, []);

  if (!cartOpen) return null;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          items: cart.map((i) => ({ id: i.id, quantity: i.quantity }))
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not place order.');
      } else {
        localStorage.setItem('nexora_saved_address', JSON.stringify(form));
        setOrderSuccess(data);
        clearCart();
        setCheckoutMode(false);
      }
    } catch {
      setError('Server connection error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full flex flex-col shadow-2xl border-l border-slate-200 dark:border-slate-800">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-lg font-bold">Your Cart</h2>
          <button onClick={() => setCartOpen(false)} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {orderSuccess ? (
            <div className="text-center py-10 space-y-3">
              <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto" />
              <h3 className="text-xl font-bold">Order Confirmed!</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Order #{orderSuccess.id} for ₹{orderSuccess.total_amount.toLocaleString('en-IN')} will be delivered to{' '}
                <span className="font-semibold text-slate-800 dark:text-slate-200">{orderSuccess.district}, Tamil Nadu</span>.
              </p>
              <button
                onClick={() => {
                  setOrderSuccess(null);
                  setCartOpen(false);
                }}
                className="mt-4 px-6 py-2.5 rounded-xl bg-accent text-white font-semibold"
              >
                Continue Shopping
              </button>
            </div>
          ) : cart.length === 0 ? (
            <p className="text-center text-slate-500 py-12">Your cart is empty.</p>
          ) : checkoutMode ? (
            <form onSubmit={handlePlaceOrder} className="space-y-3">
              <div className="p-3 rounded-xl bg-accent/10 text-accent text-xs font-medium flex items-center gap-2">
                <Truck className="w-4 h-4 shrink-0" />
                Shipping available across Tamil Nadu only.
              </div>
              {error && <p className="text-xs text-rose-500 bg-rose-500/10 p-2.5 rounded-lg">{error}</p>}
              <input
                type="text"
                required
                placeholder="Full Name"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <input
                type="tel"
                required
                placeholder="10-digit Mobile Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <textarea
                required
                rows={2}
                placeholder="Street Address / Door No."
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City / Town"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <select
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="Tamil Nadu Pincode (e.g. 600001)"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-accent text-white font-semibold hover:opacity-90 transition-opacity"
              >
                {loading ? 'Placing Order...' : `Place Order (₹${cartTotal.toLocaleString('en-IN')})`}
              </button>
              <button
                type="button"
                onClick={() => setCheckoutMode(false)}
                className="w-full text-xs text-slate-500 hover:text-accent"
              >
                Back to Cart
              </button>
            </form>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                <img
                  src={`${API_URL}${item.image}`}
                  alt={item.name}
                  className="w-16 h-16 object-cover rounded-lg bg-slate-200"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm truncate">{item.name}</h4>
                  <p className="text-xs text-accent font-bold mt-0.5">₹{item.price.toLocaleString('en-IN')}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      className="p-1 rounded bg-slate-200 dark:bg-slate-800"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      className="p-1 rounded bg-slate-200 dark:bg-slate-800"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && !checkoutMode && !orderSuccess && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex justify-between font-bold text-base">
              <span>Total</span>
              <span>₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            <button
              onClick={() => setCheckoutMode(true)}
              className="w-full py-3 rounded-xl bg-accent text-white font-semibold hover:opacity-90 transition-opacity"
            >
              Proceed to Tamil Nadu Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
