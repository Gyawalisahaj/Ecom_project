"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { checkoutCart, getCart } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

function TrashIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
    </svg>
  );
}

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<any>(null);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [orderReceipt, setOrderReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    getCart()
      .then((data) => { setCart(data); setPageLoading(false); })
      .catch(() => router.push("/login"));
  }, [router]);

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const order = await checkoutCart(address, phone);
      setOrderReceipt(order);
      setCart({ items: [], total_items: 0 });
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  }

  const itemCount = cart?.items?.length ?? 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 animate-fade-in-up">
          {/* Header */}
          <div className="mb-8">
            <Link href="/" className="inline-flex items-center gap-1 text-sm font-medium transition-colors hover:underline" style={{ color: "var(--brand-600)" }}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
              Continue Shopping
            </Link>
            <h1 className="mt-3 text-3xl font-extrabold" style={{ color: "var(--text-primary)" }}>
              Shopping Cart
            </h1>
            {!pageLoading && (
              <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
                {itemCount} item{itemCount !== 1 ? "s" : ""} in your cart
              </p>
            )}
          </div>

          {/* Order Success */}
          {orderReceipt && (
            <div
              className="mb-8 rounded-2xl border p-8 text-center animate-scale-in"
              style={{ borderColor: "#a7f3d0", background: "#ecfdf5" }}
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full" style={{ background: "#d1fae5" }}>
                <svg className="h-7 w-7" style={{ color: "var(--accent-success)" }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
              </div>
              <h2 className="text-xl font-extrabold" style={{ color: "#065f46" }}>
                Order #{orderReceipt.id} Placed Successfully!
              </h2>
              <p className="mt-2 text-sm" style={{ color: "#047857" }}>
                Total: NPR {Number(orderReceipt.total_amount).toLocaleString()} · Status: {orderReceipt.status.toUpperCase()}
              </p>
              <Link
                href="/orders"
                className="mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-md"
                style={{ background: "var(--accent-success)" }}
              >
                View My Orders
              </Link>
            </div>
          )}

          {/* Loading Skeleton */}
          {pageLoading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-20 w-full rounded-2xl" />
              ))}
            </div>
          )}

          {/* Cart Items */}
          {!pageLoading && itemCount > 0 && (
            <div className="space-y-6">
              <div
                className="divide-y overflow-hidden rounded-2xl border"
                style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}
              >
                {cart.items.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between p-5 transition-colors hover:bg-slate-50/50">
                    <div className="flex items-center gap-4">
                      <div
                        className="flex h-14 w-14 items-center justify-center rounded-xl text-lg"
                        style={{ background: "var(--surface-tertiary)" }}
                      >
                        📦
                      </div>
                      <div>
                        <p className="font-bold" style={{ color: "var(--text-primary)" }}>{item.product_name}</p>
                        <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>SKU: {item.variant_sku}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className="rounded-lg px-3 py-1 text-sm font-semibold"
                        style={{ background: "var(--surface-tertiary)", color: "var(--text-primary)" }}
                      >
                        × {item.quantity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Checkout Form */}
              <form
                onSubmit={handleCheckout}
                className="rounded-2xl border p-6 space-y-4"
                style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}
              >
                <h2 className="text-lg font-extrabold" style={{ color: "var(--text-primary)" }}>
                  Delivery Details
                </h2>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Delivery Address
                  </label>
                  <textarea
                    placeholder="e.g., New Baneshwor, Kathmandu"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    rows={3}
                    className="w-full rounded-xl border p-3 text-sm outline-none transition-colors resize-none"
                    style={{ borderColor: "var(--border-default)", background: "var(--surface-secondary)" }}
                    onFocus={(e) => (e.target.style.borderColor = "var(--brand-500)")}
                    onBlur={(e) => (e.target.style.borderColor = "var(--border-default)")}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Contact Number
                  </label>
                  <input
                    type="text"
                    placeholder="98XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors"
                    style={{ borderColor: "var(--border-default)", background: "var(--surface-secondary)" }}
                    onFocus={(e) => (e.target.style.borderColor = "var(--brand-500)")}
                    onBlur={(e) => (e.target.style.borderColor = "var(--border-default)")}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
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
                  ) : (
                    "Place Order & Checkout"
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Empty Cart */}
          {!pageLoading && itemCount === 0 && !orderReceipt && (
            <div
              className="rounded-2xl border-2 border-dashed p-16 text-center"
              style={{ borderColor: "var(--border-default)" }}
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full" style={{ background: "var(--surface-tertiary)" }}>
                <svg className="h-8 w-8" style={{ color: "var(--text-tertiary)" }} fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Your cart is empty</h3>
              <p className="mt-2 text-sm" style={{ color: "var(--text-tertiary)" }}>
                Browse our catalog and add products to get started.
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg"
                style={{ background: "var(--brand-600)" }}
              >
                Start Shopping
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
