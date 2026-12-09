'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Package, CheckCircle2, Truck, Clock } from 'lucide-react';
import Navbar from '../../components/Navbar';
import { useStore, API_URL } from '../../context/StoreContext';

const STEPS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrdersPage() {
  const { token, user, setAuthModalOpen } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`${API_URL}/api/orders/my`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-10 space-y-6 flex-1">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 rounded-full border border-slate-200 dark:border-slate-800 hover:border-accent">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-2xl font-extrabold">My Orders &amp; Tracking</h1>
        </div>

        {!user ? (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
            <p className="text-slate-500">Please sign in with your verified email to view your order history.</p>
            <button
              onClick={() => setAuthModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-accent text-white font-semibold text-sm"
            >
              Sign In
            </button>
          </div>
        ) : loading ? (
          <div className="h-40 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        ) : orders.length === 0 ? (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
            <Package className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="text-slate-500">You haven&apos;t placed any orders yet.</p>
            <Link href="/" className="inline-block px-5 py-2 rounded-xl bg-accent text-white font-semibold text-sm">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const items = JSON.parse(order.items_json || '[]');
              const currentIdx = STEPS.indexOf(order.status);

              return (
                <div
                  key={order.id}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <p className="font-bold text-base">Order #{order.id}</p>
                      <p className="text-xs text-slate-500">
                        Delivering to: {order.city}, {order.district}, Tamil Nadu - {order.pincode}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-accent">₹{order.total_amount.toLocaleString('en-IN')}</p>
                      <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-accent/10 text-accent">
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Progress Tracker */}
                  {order.status !== 'Cancelled' && (
                    <div className="grid grid-cols-4 gap-2 pt-1">
                      {STEPS.map((step, i) => {
                        const active = i <= currentIdx;
                        return (
                          <div key={step} className="flex flex-col items-center text-center gap-1">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                                active
                                  ? 'bg-accent text-white'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                              }`}
                            >
                              {i === 0 && <Clock className="w-3.5 h-3.5" />}
                              {i === 1 && <Package className="w-3.5 h-3.5" />}
                              {i === 2 && <Truck className="w-3.5 h-3.5" />}
                              {i === 3 && <CheckCircle2 className="w-3.5 h-3.5" />}
                            </div>
                            <span className={`text-[11px] font-medium ${active ? 'text-accent' : 'text-slate-400'}`}>
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Items */}
                  <div className="space-y-2 pt-2">
                    {items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-sm">
                        <img
                          src={`${API_URL}${item.image}`}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-cover bg-slate-100"
                        />
                        <span className="flex-1 font-medium truncate">{item.name}</span>
                        <span className="text-xs text-slate-500">x{item.quantity}</span>
                        <span className="font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
