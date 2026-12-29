"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuthRole } from "@/context/AuthRoleContext";
import { useTheme } from "@/context/ThemeContext";

function ShoppingBagIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
    </svg>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
    </svg>
  );
}

function PackageIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0-3-3m3 3 3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
    </svg>
  );
}

function CogIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 0 1 0 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 0 1 0-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  );
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { user, isLoggedIn, activeMode, switchMode, logout } = useAuthRole();
  const { theme, resolvedTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "glass border-b shadow-sm" : "bg-transparent"
        }`}
        style={{
          height: "var(--navbar-height)",
          borderColor: scrolled ? "var(--border-default)" : "transparent",
        }}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo & Active Mode Pill */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-bg text-white font-bold text-sm shadow-md group-hover:shadow-lg transition-shadow">
                B
              </div>
              <span className="text-xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
                buy<span className="gradient-text">it</span>
                <span className="text-xs font-medium ml-0.5" style={{ color: "var(--text-tertiary)" }}>.np</span>
              </span>
            </Link>

            {/* Seller / Buyer Mode Switcher Pill in Navbar if User is a Seller */}
            {isLoggedIn && user?.is_seller && (
              <div
                className="hidden sm:inline-flex items-center rounded-full p-0.5 border text-xs font-bold transition-all shadow-sm"
                style={{
                  background: "var(--surface-primary)",
                  borderColor: "var(--border-default)",
                }}
              >
                <button
                  onClick={() => switchMode("buyer")}
                  className={`px-2.5 py-1 rounded-full transition-all ${
                    activeMode === "buyer"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                  title="Switch to Buyer Mode"
                >
                  🛒 Buyer
                </button>
                <button
                  onClick={() => switchMode("seller")}
                  className={`px-2.5 py-1 rounded-full transition-all ${
                    activeMode === "seller"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                  title="Switch to Seller Mode (5% Fee)"
                >
                  🏷️ Seller
                </button>
              </div>
            )}
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1.5">
            {/* If in Seller Mode */}
            {isLoggedIn && activeMode === "seller" ? (
              <>
                <Link
                  href="/seller/dashboard"
                  className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ color: "var(--brand-500)" }}
                >
                  📊 Dashboard
                </Link>
                <Link
                  href="/seller/products/new"
                  className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ color: "var(--text-secondary)" }}
                >
                  ➕ List Product
                </Link>
              </>
            ) : (
              /* Buyer Mode links */
              <>
                <Link
                  href="/"
                  className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Catalog
                </Link>
                {isLoggedIn && (
                  <Link
                    href="/orders"
                    className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    <PackageIcon className="h-4 w-4" />
                    Orders
                  </Link>
                )}
                <Link
                  href="/cart"
                  className="relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <ShoppingBagIcon className="h-4 w-4" />
                  Cart
                </Link>
              </>
            )}

            {/* Settings Link (Gear Icon) */}
            <Link
              href="/settings"
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{ color: "var(--text-secondary)" }}
              title="Theme & Account Settings"
            >
              <CogIcon className="h-4 w-4" />
              <span>Settings</span>
            </Link>

            {!isLoggedIn && (
              <Link
                href="/login"
                className="ml-1 flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition-all hover:shadow-lg active:scale-[0.97]"
                style={{ background: "var(--brand-600)" }}
              >
                <UserIcon className="h-4 w-4" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            style={{ color: "var(--text-primary)" }}
          >
            {mobileOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="absolute right-0 top-0 h-full w-72 shadow-2xl animate-slide-in-right p-6 pt-20"
            style={{ background: "var(--surface-primary)", borderLeft: "1px solid var(--border-default)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {isLoggedIn && user?.is_seller && (
              <div className="mb-4 p-3 rounded-2xl border" style={{ background: "var(--surface-secondary)", borderColor: "var(--border-default)" }}>
                <p className="text-xs font-bold mb-2" style={{ color: "var(--text-secondary)" }}>Switch Mode:</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => switchMode("buyer")}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg ${
                      activeMode === "buyer" ? "bg-indigo-600 text-white" : "border"
                    }`}
                  >
                    🛒 Buyer
                  </button>
                  <button
                    onClick={() => switchMode("seller")}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg ${
                      activeMode === "seller" ? "bg-indigo-600 text-white" : "border"
                    }`}
                  >
                    🏷️ Seller
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              <Link href="/" className="rounded-xl px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800" onClick={() => setMobileOpen(false)}>
                🏠 Catalog Home
              </Link>
              <Link href="/cart" className="rounded-xl px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800" onClick={() => setMobileOpen(false)}>
                🛒 Cart
              </Link>
              <Link href="/settings" className="rounded-xl px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between" onClick={() => setMobileOpen(false)}>
                <span>⚙️ Settings & Theme</span>
                <span className="text-xs opacity-60 capitalize">{theme}</span>
              </Link>
              {isLoggedIn ? (
                <>
                  <Link href="/orders" className="rounded-xl px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800" onClick={() => setMobileOpen(false)}>
                    📦 Orders
                  </Link>
                  {user?.is_seller && (
                    <Link href="/seller/dashboard" className="rounded-xl px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800" onClick={() => setMobileOpen(false)}>
                      📊 Seller Dashboard
                    </Link>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  className="mt-4 rounded-xl px-4 py-3 text-center text-sm font-bold text-white shadow-md"
                  style={{ background: "var(--brand-600)" }}
                  onClick={() => setMobileOpen(false)}
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Spacer */}
      <div style={{ height: "var(--navbar-height)" }} />
    </>
  );
}
