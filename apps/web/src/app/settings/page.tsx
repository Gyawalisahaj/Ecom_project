"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SellerAgreementModal } from "@/components/SellerAgreementModal";
import { useTheme, Theme } from "@/context/ThemeContext";
import { useAuthRole } from "@/context/AuthRoleContext";

export default function SettingsPage() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { user, isLoggedIn, activeMode, switchMode, logout } = useAuthRole();

  const [sellerModalOpen, setSellerModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Additional settings state
  const [currency, setCurrency] = useState("NPR");
  const [deliveryProvince, setDeliveryProvince] = useState("Bagmati (Kathmandu Valley)");
  const [orderNotifications, setOrderNotifications] = useState(true);
  const [promoAlerts, setPromoAlerts] = useState(false);
  const [soundEffects, setSoundEffects] = useState(true);
  const [savedSettingsNotice, setSavedSettingsNotice] = useState(false);

  function handleSavePreferences() {
    setSavedSettingsNotice(true);
    setTimeout(() => setSavedSettingsNotice(false), 2500);
  }

  const themes: { id: Theme; label: string; icon: string; desc: string }[] = [
    {
      id: "light",
      label: "Light Mode",
      icon: "☀️",
      desc: "Clean, high-contrast bright theme",
    },
    {
      id: "dark",
      label: "Dark Mode",
      icon: "🌙",
      desc: "Deep OLED dark surfaces for night viewing",
    },
    {
      id: "system",
      label: "System Default",
      icon: "💻",
      desc: "Follows your OS or browser appearance",
    },
  ];

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <span>Control Center</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Settings & Preferences
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            Customize your visual theme, delivery defaults, security, notifications, and manage account roles.
          </p>
        </div>

        {savedSettingsNotice && (
          <div
            className="mb-8 flex items-center justify-between rounded-2xl p-4 text-sm font-medium animate-scale-in"
            style={{
              background: "rgba(16, 185, 129, 0.1)",
              border: "1px solid rgba(16, 185, 129, 0.25)",
              color: "#10b981",
            }}
          >
            <span>✅ Preferences updated successfully.</span>
            <button onClick={() => setSavedSettingsNotice(false)} className="font-bold">✕</button>
          </div>
        )}

        {successMessage && (
          <div
            className="mb-8 flex items-center justify-between rounded-2xl p-4 text-sm font-medium animate-scale-in"
            style={{
              background: "rgba(16, 185, 129, 0.1)",
              border: "1px solid rgba(16, 185, 129, 0.25)",
              color: "#10b981",
            }}
          >
            <div className="flex items-center gap-2">
              <span>🎉</span>
              <span>{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage("")} className="font-bold">✕</button>
          </div>
        )}

        {/* Section 1: Appearance / Theme Settings */}
        <section
          className="mb-8 rounded-3xl p-6 sm:p-8 border shadow-sm transition-all"
          style={{
            background: "var(--surface-primary)",
            borderColor: "var(--border-default)",
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
                🎨 Appearance & Display Theme
              </h2>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Currently displaying: <strong className="capitalize">{theme === "system" ? `System Default (${resolvedTheme} active)` : theme}</strong>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
            {themes.map((t) => {
              const isActive = theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`flex flex-col items-start p-5 rounded-2xl border text-left transition-all relative ${
                    isActive
                      ? "ring-2 ring-indigo-500 shadow-md"
                      : "hover:border-indigo-300 dark:hover:border-indigo-700"
                  }`}
                  style={{
                    background: isActive ? "rgba(99, 102, 241, 0.08)" : "var(--surface-secondary)",
                    borderColor: isActive ? "var(--brand-500)" : "var(--border-default)",
                  }}
                >
                  {isActive && (
                    <span className="absolute top-3 right-3 text-[10px] bg-indigo-600 text-white font-bold px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  )}
                  <span className="text-3xl mb-2">{t.icon}</span>
                  <span className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>
                    {t.label}
                  </span>
                  <span className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                    {t.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Account Roles & Mode Switcher */}
        <section
          className="mb-8 rounded-3xl p-6 sm:p-8 border shadow-sm transition-all"
          style={{
            background: "var(--surface-primary)",
            borderColor: "var(--border-default)",
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
                👤 Account & Role Management
              </h2>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Switch between Buyer and Seller workspace modes with automatic navigation.
              </p>
            </div>
          </div>

          {!isLoggedIn ? (
            <div
              className="rounded-2xl p-6 text-center border"
              style={{ background: "var(--surface-secondary)", borderColor: "var(--border-default)" }}
            >
              <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                You are currently browsing as a guest.
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                Sign in to manage personal addresses, track orders, or sell electronics.
              </p>
              <Link
                href="/login"
                className="mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:shadow-lg"
                style={{ background: "var(--brand-600)" }}
              >
                Sign In / Register
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* User profile card */}
              <div
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border"
                style={{ background: "var(--surface-secondary)", borderColor: "var(--border-default)" }}
              >
                <div>
                  <p className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>
                    {user?.first_name || "BuyIt Customer"}
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    {user?.email}
                  </p>
                </div>
                <div className="mt-3 sm:mt-0 flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
                    Buyer Active
                  </span>
                  {user?.is_seller ? (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400">
                      Seller Verified (5% Agreement)
                    </span>
                  ) : (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      Buyer Only
                    </span>
                  )}
                </div>
              </div>

              {/* Active Role Switching with auto-redirects */}
              {user?.is_seller ? (
                <div
                  className="rounded-2xl p-5 border"
                  style={{ background: "rgba(99, 102, 241, 0.05)", borderColor: "var(--brand-500)" }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>
                        🔄 Workspace Mode Switcher
                      </h3>
                      <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                        Switching automatically takes you to the relevant page (Catalog or Seller Dashboard).
                      </p>
                    </div>

                    <div className="inline-flex rounded-xl p-1 border shadow-inner" style={{ background: "var(--surface-primary)", borderColor: "var(--border-default)" }}>
                      <button
                        onClick={() => switchMode("buyer")}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                          activeMode === "buyer"
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "text-slate-600 dark:text-slate-300 hover:text-indigo-600"
                        }`}
                      >
                        🛒 Buyer (Catalog)
                      </button>
                      <button
                        onClick={() => switchMode("seller")}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                          activeMode === "seller"
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "text-slate-600 dark:text-slate-300 hover:text-indigo-600"
                        }`}
                      >
                        🏷️ Seller (Dashboard)
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Upgrade to Seller Option */
                <div
                  className="rounded-2xl p-6 border transition-all"
                  style={{
                    background: "rgba(245, 158, 11, 0.05)",
                    borderColor: "rgba(245, 158, 11, 0.3)",
                  }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        Become a Seller
                      </span>
                      <h3 className="text-base font-extrabold mt-1" style={{ color: "var(--text-primary)" }}>
                        Sell tech products to thousands across Nepal
                      </h3>
                      <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                        Upgrade your account to list products and track net earnings. Requires accepting the 5% platform deduction agreement.
                      </p>
                    </div>

                    <button
                      onClick={() => setSellerModalOpen(true)}
                      className="shrink-0 flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:shadow-lg active:scale-95"
                      style={{ background: "#f59e0b" }}
                    >
                      🏷️ Become a Seller
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Section 3: Localization & Shipping Defaults (Thoughtful Nepali E-Commerce Settings) */}
        <section
          className="mb-8 rounded-3xl p-6 sm:p-8 border shadow-sm transition-all"
          style={{
            background: "var(--surface-primary)",
            borderColor: "var(--border-default)",
          }}
        >
          <div className="mb-6">
            <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
              📍 Regional & Delivery Defaults
            </h2>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Customize your default delivery zone across Nepal and preferred currency format.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Default Delivery Province
              </label>
              <select
                value={deliveryProvince}
                onChange={(e) => setDeliveryProvince(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2.5 text-xs font-semibold outline-none"
                style={{
                  background: "var(--surface-secondary)",
                  borderColor: "var(--border-default)",
                  color: "var(--text-primary)",
                }}
              >
                <option value="Bagmati (Kathmandu Valley)">Bagmati (Kathmandu, Lalitpur, Bhaktapur)</option>
                <option value="Gandaki (Pokhara)">Gandaki (Pokhara & surrounding districts)</option>
                <option value="Koshi Province (Biratnagar)">Koshi Province (Biratnagar, Dharan, Itahari)</option>
                <option value="Madhesh Province (Birgunj)">Madhesh Province (Birgunj, Janakpur)</option>
                <option value="Lumbini Province (Butwal)">Lumbini Province (Butwal, Bhairahawa)</option>
                <option value="Karnali Province (Surkhet)">Karnali Province (Surkhet)</option>
                <option value="Sudurpashchim (Dhangadhi)">Sudurpashchim (Dhangadhi, Mahendranagar)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Currency Display
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2.5 text-xs font-semibold outline-none"
                style={{
                  background: "var(--surface-secondary)",
                  borderColor: "var(--border-default)",
                  color: "var(--text-primary)",
                }}
              >
                <option value="NPR">Nepalese Rupee (NPR / रू)</option>
                <option value="USD">US Dollar (USD $ equivalent)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Section 4: Notifications & Audio */}
        <section
          className="mb-8 rounded-3xl p-6 sm:p-8 border shadow-sm transition-all"
          style={{
            background: "var(--surface-primary)",
            borderColor: "var(--border-default)",
          }}
        >
          <div className="mb-4">
            <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
              🔔 Notifications & Audio
            </h2>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Manage alerts for order updates, seller transactions, and price drops.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <label className="flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer" style={{ background: "var(--surface-secondary)", borderColor: "var(--border-default)" }}>
              <div>
                <p className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>Order Tracking SMS & Email Alerts</p>
                <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>Receive instant notifications when your package is dispatched</p>
              </div>
              <input
                type="checkbox"
                checked={orderNotifications}
                onChange={(e) => setOrderNotifications(e.target.checked)}
                className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer" style={{ background: "var(--surface-secondary)", borderColor: "var(--border-default)" }}>
              <div>
                <p className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>Gadget Deals & Dashain Discounts</p>
                <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>Weekly curated tech price drops and coupons</p>
              </div>
              <input
                type="checkbox"
                checked={promoAlerts}
                onChange={(e) => setPromoAlerts(e.target.checked)}
                className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer" style={{ background: "var(--surface-secondary)", borderColor: "var(--border-default)" }}>
              <div>
                <p className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>Checkout & Payment Feedback Sound</p>
                <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>Play confirmation tones upon Khalti/eSewa/COD payment success</p>
              </div>
              <input
                type="checkbox"
                checked={soundEffects}
                onChange={(e) => setSoundEffects(e.target.checked)}
                className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
            </label>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              onClick={handleSavePreferences}
              className="rounded-xl px-5 py-2 text-xs font-bold text-white shadow-sm hover:shadow-md transition-all active:scale-95"
              style={{ background: "var(--brand-600)" }}
            >
              Save Preferences
            </button>
          </div>
        </section>

        {/* Section 5: Security & Logout (Keep Logout cleanly inside Settings) */}
        {isLoggedIn && (
          <section
            className="rounded-3xl p-6 sm:p-8 border shadow-sm transition-all"
            style={{
              background: "var(--surface-primary)",
              borderColor: "var(--border-default)",
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-red-600 dark:text-red-400">
                  🔒 Session & Logout
                </h2>
                <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                  Signed in as <strong>{user?.email}</strong>. Logging out ends your active session on this device.
                </p>
              </div>

              <button
                onClick={logout}
                className="shrink-0 flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-red-700 transition-all active:scale-95 bg-red-600"
              >
                <span>🚪 Sign Out / Logout</span>
              </button>
            </div>
          </section>
        )}

        <SellerAgreementModal
          isOpen={sellerModalOpen}
          onClose={() => setSellerModalOpen(false)}
          onSuccess={() =>
            setSuccessMessage("Congratulations! Your account is now upgraded to Seller.")
          }
        />
      </main>
    </>
  );
}
