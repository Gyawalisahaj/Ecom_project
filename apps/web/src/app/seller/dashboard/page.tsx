"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { useAuthRole } from "@/context/AuthRoleContext";

export default function SellerDashboardPage() {
  const { user, isLoggedIn, activeMode, switchMode } = useAuthRole();

  // Simulated metrics based on 5% platform deduction structure
  const stats = [
    { label: "Gross Sales", value: "NPR 148,000", change: "+12.5%", color: "text-indigo-600 dark:text-indigo-400" },
    { label: "BuyIt Platform Fee (5%)", value: "- NPR 7,400", change: "Fixed 5%", color: "text-amber-600 dark:text-amber-400" },
    { label: "Net Payout (95%)", value: "NPR 140,600", change: "Ready for withdrawal", color: "text-emerald-600 dark:text-emerald-400" },
    { label: "Active Listings", value: "8 Products", change: "2 out of stock", color: "text-blue-600 dark:text-blue-400" },
  ];

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Seller Command Center
              </span>
              <span className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded-full font-bold">
                5% Commission Active
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight mt-1" style={{ color: "var(--text-primary)" }}>
              Seller Dashboard
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
              Manage your inventory, monitor sales, and view transparent 95% net payouts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/seller/products/new"
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:shadow-lg active:scale-95"
              style={{ background: "var(--brand-600)" }}
            >
              ➕ Publish New Product
            </Link>
            <button
              onClick={() => switchMode("buyer")}
              className="rounded-xl px-4 py-2.5 text-xs font-semibold border transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{ borderColor: "var(--border-default)", color: "var(--text-secondary)" }}
            >
              Switch to Buyer Mode 🛒
            </button>
          </div>
        </div>

        {/* 5% Agreement Notice Banner */}
        <div
          className="mb-8 rounded-2xl p-4 border flex items-center justify-between"
          style={{
            background: "rgba(245, 158, 11, 0.08)",
            borderColor: "rgba(245, 158, 11, 0.25)",
          }}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">📋</span>
            <div className="text-xs">
              <p className="font-bold text-amber-600 dark:text-amber-400">
                Standard Seller Policy Agreement Verified
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                Your account is verified under BuyIt&apos;s standard terms: <strong>5% platform fee deduction</strong> per transaction. 95% of every completed sale is credited to your balance.
              </p>
            </div>
          </div>
          <Link
            href="/settings"
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline shrink-0 ml-4"
          >
            Review Terms →
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl p-5 border shadow-xs"
              style={{
                background: "var(--surface-primary)",
                borderColor: "var(--border-default)",
              }}
            >
              <p className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                {stat.label}
              </p>
              <p className={`text-2xl font-extrabold mt-2 ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-[11px] mt-1 font-medium opacity-75" style={{ color: "var(--text-secondary)" }}>
                {stat.change}
              </p>
            </div>
          ))}
        </div>

        {/* Commission Breakdown & Settlement Simulation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div
            className="lg:col-span-2 rounded-3xl p-6 sm:p-8 border shadow-sm"
            style={{
              background: "var(--surface-primary)",
              borderColor: "var(--border-default)",
            }}
          >
            <h2 className="text-lg font-bold mb-4" style={{ color: "var(--text-primary)" }}>
              Recent Orders & 5% Deduction Ledger
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b" style={{ borderColor: "var(--border-default)", color: "var(--text-secondary)" }}>
                    <th className="pb-3 font-semibold">Order ID</th>
                    <th className="pb-3 font-semibold">Item</th>
                    <th className="pb-3 font-semibold">Gross Amount</th>
                    <th className="pb-3 font-semibold">5% BuyIt Fee</th>
                    <th className="pb-3 font-semibold">Net Payout</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border-default)" }}>
                  {[
                    { id: "#NP-8821", item: "Logitech MX Master 3S Mouse", gross: 14500, fee: 725, net: 13775, status: "Paid" },
                    { id: "#NP-8819", item: "Keychron K2 Pro Mechanical Keyboard", gross: 18000, fee: 900, net: 17100, status: "Paid" },
                    { id: "#NP-8805", item: "Anker 737 Power Bank (24,000mAh)", gross: 21500, fee: 1075, net: 20425, status: "Pending" },
                    { id: "#NP-8790", item: "Samsung T7 Shield 1TB Portable SSD", gross: 19500, fee: 975, net: 18525, status: "Paid" },
                  ].map((row) => (
                    <tr key={row.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                      <td className="py-3 font-bold text-indigo-600 dark:text-indigo-400">{row.id}</td>
                      <td className="py-3 font-medium" style={{ color: "var(--text-primary)" }}>{row.item}</td>
                      <td className="py-3" style={{ color: "var(--text-primary)" }}>NPR {row.gross.toLocaleString()}</td>
                      <td className="py-3 text-amber-600 font-semibold">- NPR {row.fee.toLocaleString()}</td>
                      <td className="py-3 text-emerald-600 font-bold">NPR {row.net.toLocaleString()}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          row.status === "Paid" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400"
                        }`}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions & Store Info */}
          <div
            className="rounded-3xl p-6 sm:p-8 border shadow-sm flex flex-col justify-between"
            style={{
              background: "var(--surface-primary)",
              borderColor: "var(--border-default)",
            }}
          >
            <div>
              <h2 className="text-lg font-bold mb-3" style={{ color: "var(--text-primary)" }}>
                Payout Destination
              </h2>
              <div
                className="p-4 rounded-2xl border mb-4"
                style={{ background: "var(--surface-secondary)", borderColor: "var(--border-default)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-purple-600 text-white font-bold flex items-center justify-center text-xs">
                    K
                  </div>
                  <div>
                    <p className="font-bold text-xs" style={{ color: "var(--text-primary)" }}>Khalti Merchant / Wallet</p>
                    <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>Linked: 98********</p>
                  </div>
                </div>
              </div>

              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Quick Shortcuts</h3>
              <div className="space-y-2">
                <Link
                  href="/seller/products/new"
                  className="flex items-center justify-between p-3 rounded-xl border text-xs font-semibold hover:border-indigo-500 transition-colors"
                  style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                >
                  <span>📦 Create Product Listing</span>
                  <span>→</span>
                </Link>
                <Link
                  href="/settings"
                  className="flex items-center justify-between p-3 rounded-xl border text-xs font-semibold hover:border-indigo-500 transition-colors"
                  style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                >
                  <span>⚙️ Account & Mode Settings</span>
                  <span>→</span>
                </Link>
                <Link
                  href="/"
                  className="flex items-center justify-between p-3 rounded-xl border text-xs font-semibold hover:border-indigo-500 transition-colors"
                  style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                >
                  <span>🛒 View Catalog as Buyer</span>
                  <span>→</span>
                </Link>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t text-[11px] text-center" style={{ borderColor: "var(--border-default)", color: "var(--text-tertiary)" }}>
              BuyIt Nepal Seller Platform • 5% Fair Commission Model
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
