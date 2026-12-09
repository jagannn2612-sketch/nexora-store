'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Truck, RotateCcw, Shield, FileText } from 'lucide-react';
import Navbar from '../../components/Navbar';

export default function PoliciesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-10 space-y-8 flex-1">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 rounded-full border border-slate-200 dark:border-slate-800 hover:border-accent">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-3xl font-extrabold">Nexora Store Policies</h1>
        </div>

        <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Truck className="w-5 h-5 text-accent" /> 1. Shipping Policy (Tamil Nadu Only)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Nexora currently ships exclusively within <strong>Tamil Nadu</strong>. Orders are dispatched within 24–48 hours and typically delivered within 2–5 business days across all 38 districts of Tamil Nadu. A valid 6-digit Tamil Nadu pincode (starting with 6) is required at checkout.
          </p>
        </section>

        <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-accent" /> 2. Return &amp; Replacement Policy
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            We offer a <strong>7-day replacement guarantee</strong> for manufacturing defects, physical damage during transit, or wrong items delivered. Products must be unused and returned in their original packaging with all accessories and invoice.
          </p>
        </section>

        <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Shield className="w-5 h-5 text-accent" /> 3. Privacy Policy
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            We collect only the information needed to verify your account (via Email OTP) and deliver your order (name, phone number, and Tamil Nadu shipping address). We never sell or share your personal data with third-party marketers.
          </p>
        </section>

        <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <FileText className="w-5 h-5 text-accent" /> 4. Terms &amp; Conditions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            All prices are listed in Indian Rupees (INR ₹) and include applicable taxes. By placing an order on Nexora, you confirm that your email and Tamil Nadu delivery details are accurate.
          </p>
        </section>
      </main>
    </div>
  );
}
