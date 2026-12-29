"use client";

import { useState } from "react";
import { useAuthRole } from "@/context/AuthRoleContext";
import { SellerAgreementModal } from "./SellerAgreementModal";

export function HeroSection() {
  const { user, isLoggedIn, switchMode } = useAuthRole();
  const [agreementOpen, setAgreementOpen] = useState(false);

  return (
    <section className="relative overflow-hidden" style={{ background: "var(--surface-primary)" }}>
      {/* Decorative gradient blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 -right-24 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ background: "var(--brand-400)" }}
        />
        <div
          className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full opacity-15 blur-3xl"
          style={{ background: "#7c3aed" }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Left — Copy */}
          <div className="animate-fade-in-up">
            <div
              className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold"
              style={{ background: "var(--brand-50)", color: "var(--brand-700)" }}
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: "var(--brand-500)" }} />
              Nepal&apos;s #1 Tech Store
            </div>

            <h1
              className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl"
              style={{ color: "var(--text-primary)" }}
            >
              The best tech,{" "}
              <span className="gradient-text">delivered&nbsp;to&nbsp;you</span>
            </h1>

            <p
              className="mt-5 max-w-lg text-lg leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              From powerful laptops to flagship smartphones — browse genuine products at competitive Nepali prices with nationwide shipping.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl active:scale-[0.97]"
                style={{ background: "var(--brand-600)" }}
              >
                Browse Products
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </a>
              {isLoggedIn && user?.is_seller ? (
                <button
                  type="button"
                  onClick={() => switchMode("seller")}
                  className="group inline-flex items-center gap-2.5 rounded-xl px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.97]"
                  style={{
                    background: "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)",
                  }}
                >
                  <span className="text-base transition-transform group-hover:scale-110">🏷️</span>
                  <span>Start Selling</span>
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide">
                    Seller Hub
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setAgreementOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border px-6 py-3 text-sm font-semibold transition-all hover:shadow-md hover:border-indigo-500 active:scale-[0.97]"
                  style={{
                    borderColor: "var(--border-default)",
                    background: "var(--surface-primary)",
                    color: "var(--text-primary)",
                  }}
                >
                  <span>🏷️</span>
                  <span>Register as Seller</span>
                </button>
              )}
            </div>

            {/* Trust Badges */}
            <div className="mt-10 flex flex-wrap items-center gap-6">
              {[
                { icon: "🛡️", label: "Genuine Products" },
                { icon: "🚚", label: "Fast Delivery" },
                { icon: "💳", label: "Khalti Payment" },
              ].map((badge) => (
                <div key={badge.label} className="flex items-center gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                  <span className="text-lg">{badge.icon}</span>
                  <span className="font-medium">{badge.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Feature Cards */}
          <div className="hidden lg:block animate-fade-in-up stagger-2">
            <div className="grid grid-cols-2 gap-4">
              {[
                { emoji: "💻", title: "Laptops", desc: "MacBook, ROG, ThinkPad & more", color: "#dbeafe" },
                { emoji: "📱", title: "Phones", desc: "iPhone, Samsung, Pixel flagships", color: "#fce7f3" },
                { emoji: "🖥️", title: "Desktops", desc: "Custom builds & workstations", color: "#e0e7ff" },
                { emoji: "🎮", title: "GPUs", desc: "RTX 4080, RX 7900 & beyond", color: "#dcfce7" },
              ].map((card, i) => (
                <div
                  key={card.title}
                  className={`group cursor-default rounded-2xl border p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
                    i === 0 ? "col-span-2" : ""
                  }`}
                  style={{
                    borderColor: "var(--border-default)",
                    background: "var(--surface-primary)",
                  }}
                >
                  <div
                    className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl text-lg"
                    style={{ background: card.color }}
                  >
                    {card.emoji}
                  </div>
                  <h3 className="font-semibold" style={{ color: "var(--text-primary)" }}>{card.title}</h3>
                  <p className="mt-1 text-sm" style={{ color: "var(--text-tertiary)" }}>{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom fade to surface-secondary */}
      <div
        className="h-16"
        style={{
          background: `linear-gradient(to bottom, var(--surface-primary), var(--surface-secondary))`,
        }}
      />

      <SellerAgreementModal
        isOpen={agreementOpen}
        onClose={() => setAgreementOpen(false)}
      />
    </section>
  );
}
