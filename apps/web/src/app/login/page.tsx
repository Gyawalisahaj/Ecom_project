"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginUser, registerUser } from "@/lib/api";

export default function AuthPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        await registerUser({
          email,
          password,
          first_name: firstName,
          phone_number: phone,
          is_seller: false,
          seller_agreed: false,
        });
      }
      await loginUser(email, password);
      window.location.href = "/";
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen" style={{ background: "var(--surface-secondary)" }}>
      {/* Left — Branding Panel */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 gradient-bg relative overflow-hidden text-white"
      >
        {/* Decorative circles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -left-20 h-80 w-80 rounded-full bg-white/10" />
          <div className="absolute -bottom-10 -right-10 h-64 w-64 rounded-full bg-white/5" />
          <div className="absolute top-1/2 left-1/3 h-40 w-40 rounded-full bg-white/5" />
        </div>

        <div className="relative">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white font-bold">
              B
            </div>
            <span className="text-2xl font-bold text-white">
              buyit<span className="opacity-60">.np</span>
            </span>
          </Link>
        </div>

        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight text-white">
            Nepal&apos;s premium
            <br />
            electronics marketplace
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/80">
            Buy authentic electronics or sell directly to thousands of tech enthusiasts across Nepal.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-6">
            {[
              { value: "700+", label: "Products" },
              { value: "5% Fee", label: "Lowest in Nepal" },
              { value: "24/7", label: "Instant Switch" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-extrabold text-white">{stat.value}</p>
                <p className="text-sm text-white/70">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-white/50">
          © {new Date().getFullYear()} BuyIt Nepal • Buyer & Seller Ecosystem
        </p>
      </div>

      {/* Right — Form */}
      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-fade-in-up">
          {/* Mobile logo */}
          <div className="mb-8 lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-bg text-white font-bold text-sm">
                B
              </div>
              <span className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
                buy<span className="gradient-text">it</span>
                <span className="text-xs font-medium ml-0.5" style={{ color: "var(--text-tertiary)" }}>.np</span>
              </span>
            </Link>
          </div>

          <h1 className="text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>
            {isRegister ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
            {isRegister
              ? "Create a Buyer account to start shopping"
              : "Sign in to manage your shopping and orders"}
          </p>

          {error && (
            <div
              className="mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium animate-scale-in"
              style={{ background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.2)" }}
            >
              <svg className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Ram Sharma"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors"
                    style={{
                      borderColor: "var(--border-default)",
                      background: "var(--surface-primary)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="98XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors"
                    style={{
                      borderColor: "var(--border-default)",
                      background: "var(--surface-primary)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors"
                style={{
                  borderColor: "var(--border-default)",
                  background: "var(--surface-primary)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Password
              </label>
              <input
                type="password"
                placeholder="Min 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors"
                style={{
                  borderColor: "var(--border-default)",
                  background: "var(--surface-primary)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: "var(--brand-600)" }}
            >
              {loading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Processing...
                </>
              ) : isRegister ? (
                "Create Account (Buyer)"
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsRegister(!isRegister); setError(""); }}
              className="text-sm font-medium transition-colors hover:underline"
              style={{ color: "var(--brand-600)" }}
            >
              {isRegister ? "Already have an account? Sign in" : "New customer? Create an account"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
