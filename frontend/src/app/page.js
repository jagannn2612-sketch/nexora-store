'use client';
import React, { useEffect, useState } from 'react';
import { Truck, ShieldCheck, Sparkles, ShoppingBag, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import AuthModal from '../components/AuthModal';
import CartDrawer from '../components/CartDrawer';
import { useStore, API_URL } from '../context/StoreContext';

export default function HomePage() {
  const { handleAddToCart } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [brand, setBrand] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'All') params.append('category', category);
    if (brand !== 'All') params.append('brand', brand);
    if (search.trim()) params.append('search', search.trim());

    setLoading(true);
    fetch(`${API_URL}/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, brand, search]);

  const categories = ['All', 'Earbuds', 'Smartwatches', 'Laptops', 'Smartphones'];
  const brands = ['All', 'Noise', 'Samsung', 'boAt', 'ASUS', 'Apple', 'Aetherium'];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar search={search} setSearch={setSearch} />
      <AuthModal />
      <CartDrawer />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-100 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold">
              <Truck className="w-3.5 h-3.5" />
              Fast Delivery Across Tamil Nadu Only
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Next-Gen Audio &amp; Wearables at <span className="text-accent">Nexora</span>
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              Shop genuine earbuds and smartwatches from Noise, Samsung, and boAt. Customize your store theme anytime from the top bar.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-accent" /> Verified Email Checkout
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-accent" /> 100% Genuine Products
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-8 pb-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-1">Category:</span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  category === cat
                    ? 'bg-accent text-white shadow-md'
                    : 'bg-slate-200/70 dark:bg-slate-800/80 hover:bg-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Brand Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-1">Brand:</span>
            {brands.map((b) => (
              <button
                key={b}
                onClick={() => setBrand(b)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  brand === b
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            No products found matching your filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, idx) => (
              <div
                key={product.id}
                style={{ animationDelay: `${idx * 40}ms` }}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-xl hover:border-accent/50 transition-all duration-300 flex flex-col animate-fade-up"
              >
                <div
                  onClick={() => setSelectedProduct(product)}
                  className="relative aspect-[4/5] bg-slate-100 dark:bg-slate-950 overflow-hidden cursor-pointer"
                >
                  <img
                    src={`${API_URL}${product.image}`}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/70 text-white backdrop-blur-sm">
                    {product.brand}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">{product.category}</p>
                    <h3
                      onClick={() => setSelectedProduct(product)}
                      className="font-bold text-base mt-0.5 line-clamp-1 cursor-pointer hover:text-accent transition-colors"
                    >
                      {product.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-lg font-extrabold">₹{product.price.toLocaleString('en-IN')}</span>
                      {product.mrp > product.price && (
                        <span className="text-xs text-slate-400 line-through ml-1.5">
                          ₹{product.mrp.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent text-white text-xs font-semibold hover:opacity-90 active:scale-95 transition-all"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 relative animate-fade-up">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute right-3 top-3 z-10 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="bg-slate-100 dark:bg-slate-950">
              <img
                src={`${API_URL}${selectedProduct.image}`}
                alt={selectedProduct.name}
                className="w-full h-full object-cover max-h-96"
              />
            </div>
            <div className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase text-accent">
                  {selectedProduct.brand} • {selectedProduct.category}
                </span>
                <h2 className="text-2xl font-extrabold">{selectedProduct.name}</h2>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-accent">
                    ₹{selectedProduct.price.toLocaleString('en-IN')}
                  </span>
                  {selectedProduct.mrp > selectedProduct.price && (
                    <span className="text-sm text-slate-400 line-through">
                      ₹{selectedProduct.mrp.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 pt-2">{selectedProduct.description}</p>
                <div className="pt-2">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Key Specs</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{selectedProduct.specs}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  handleAddToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
                className="w-full py-3 rounded-xl bg-accent text-white font-semibold hover:opacity-90 transition-opacity"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 space-y-2">
        <p>© {new Date().getFullYear()} Nexora Electronics • Shipping across Tamil Nadu only.</p>
        <div className="flex justify-center gap-4">
          <a href="/policies" className="hover:text-accent underline">Store Policies (Shipping, Returns, Privacy &amp; Terms)</a>
        </div>
      </footer>
    </div>
  );
}
