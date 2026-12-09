'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Sun, Moon, Palette, ShoppingCart, User, LogOut, ShieldCheck, Zap, Search } from 'lucide-react';
import { useStore, ACCENT_COLORS } from '../context/StoreContext';

export default function Navbar({ search, setSearch }) {
  const { theme, toggleTheme, accent, changeAccent, user, logout, cartCount, setAuthModalOpen, setCartOpen } = useStore();
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <span className="p-1.5 rounded-lg bg-accent text-white shadow-sm">
            <Zap className="w-5 h-5" />
          </span>
          <span>NEXORA</span>
        </Link>

        {/* Search */}
        {setSearch && (
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search earbuds, smartwatches, brands..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-full border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Accent Color Picker */}
          <div className="relative">
            <button
              onClick={() => setPaletteOpen(!paletteOpen)}
              title="Choose Accent Color"
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
            >
              <Palette className="w-5 h-5 text-accent" />
            </button>
            {paletteOpen && (
              <div className="absolute right-0 mt-2 w-48 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-50">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Accent Color</p>
                <div className="grid grid-cols-3 gap-2">
                  {ACCENT_COLORS.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => {
                        changeAccent(c);
                        setPaletteOpen(false);
                      }}
                      title={c.name}
                      className={`h-8 rounded-lg flex items-center justify-center border-2 transition-transform hover:scale-105 ${
                        accent.name === c.name ? 'border-slate-900 dark:border-white' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Light / Dark Toggle */}
          <button
            onClick={toggleTheme}
            title="Toggle Light / Dark Mode"
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </button>

          {/* User Auth */}
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/orders"
                title="View My Orders"
                className="hidden sm:inline text-xs font-medium px-2.5 py-1 rounded-full bg-accent/10 text-accent hover:bg-accent/20 transition-colors"
              >
                {user.name || user.email} • Orders
              </Link>
              <button
                onClick={logout}
                title="Sign Out"
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-500 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 transition-opacity"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}

          {/* Cart */}
          <button
            onClick={() => setCartOpen(true)}
            className="relative p-2 rounded-full bg-accent text-white hover:opacity-90 transition-opacity"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
