"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { checkoutCart, getCart, initiateKhaltiPayment, removeFromCart } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

function TrashIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
    </svg>
  );
}

const PAYMENT_METHODS = [
  {
    id: "Cash on Delivery (COD)",
    title: "Cash on Delivery (COD)",
    subtitle: "Pay cash at your doorstep when package arrives",
    icon: "💵",
    tag: "Popular",
  },
  {
    id: "Khalti Wallet",
    title: "Khalti Digital Wallet",
    subtitle: "Instant payment via Khalti App / Web",
    icon: "🟣",
    tag: "Instant",
  },
  {
    id: "eSewa Mobile Wallet",
    title: "eSewa Mobile Wallet",
    subtitle: "Pay seamlessly with your eSewa ID / QR",
    icon: "🟢",
    tag: "Instant",
  },
  {
    id: "ConnectIPS / Mobile Banking",
    title: "Mobile Banking / ConnectIPS",
    subtitle: "All Nepali commercial banks",
    icon: "🏦",
    tag: "Bank Direct",
  },
];

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<any>(null);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [isOutsideValley, setIsOutsideValley] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery (COD)");
  const [orderReceipt, setOrderReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [removingId, setRemovingId] = useState<number | null>(null);

  useEffect(() => {
    getCart()
      .then((data) => {
        setCart(data);
        setPageLoading(false);
      })
      .catch(() => router.push("/login"));
  }, [router]);

  async function handleRemoveItem(itemId: number) {
    setRemovingId(itemId);
    try {
      const updatedCart = await removeFromCart(itemId);
      setCart(updatedCart);
    } catch (err) {
      console.error("Failed to remove item:", err);
    } finally {
      setRemovingId(null);
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const order = await checkoutCart(address, phone, paymentMethod, undefined, 1, isOutsideValley);

      if (paymentMethod === "Khalti Wallet") {
        try {
          const khaltiRes = await initiateKhaltiPayment(order.id);
          if (khaltiRes?.payment_url) {
            window.location.href = khaltiRes.payment_url;
            return;
          }
        } catch {
          // fallback
        }
      }

      setOrderReceipt(order);
      setCart({ items: [], total_items: 0, total_amount: 0 });
    } catch (err: any) {
      alert(err.message || "Failed to checkout");
    } finally {
      setLoading(false);
    }
  }

  const items = cart?.items || [];
  const itemCount = cart?.total_items || items.length;
  const totalAmount = cart?.total_amount || items.reduce((sum: number, it: any) => sum + (it.total_price || 0), 0);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 animate-fade-in-up">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-sm font-medium transition-colors hover:underline"
              style={{ color: "var(--brand-600)" }}
            >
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

          {/* Order Success Screen */}
          {orderReceipt && (
            <div
              className="mb-8 rounded-3xl border p-8 text-center animate-scale-in"
              style={{ borderColor: "#a7f3d0", background: "#ecfdf5" }}
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">
                🎉
              </div>
              <h2 className="text-2xl font-black text-emerald-900">
                Order #{orderReceipt.id} Placed Successfully!
              </h2>
              <p className="mt-2 text-sm text-emerald-800">
                Total Amount: <strong>NPR {Number(orderReceipt.total_amount).toLocaleString()}</strong> · Status: {orderReceipt.status.toUpperCase()}
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                Payment: {paymentMethod} · Delivery to: {address}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link
                  href="/orders"
                  className="rounded-xl px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg"
                  style={{ background: "var(--brand-600)" }}
                >
                  View My Orders
                </Link>
                <Link
                  href="/"
                  className="rounded-xl border border-emerald-300 bg-white px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
                >
                  Back to Store
                </Link>
              </div>
            </div>
          )}

          {/* Loading Skeleton */}
          {pageLoading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-24 w-full rounded-2xl" />
              ))}
            </div>
          )}

          {/* Cart Items List */}
          {!pageLoading && items.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                <div
                  className="divide-y overflow-hidden rounded-3xl border"
                  style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}
                >
                  {items.map((item: any) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-5 transition-colors hover:bg-slate-50/50"
                    >
                      {/* Product Thumbnail & Details */}
                      <div className="flex items-center gap-4">
                        <div
                          className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl border p-1"
                          style={{ borderColor: "var(--border-default)", background: "var(--surface-secondary)" }}
                        >
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt={item.product_name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="text-xl">📦</span>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-900 line-clamp-1">{item.product_name}</p>
                          <p className="text-xs text-slate-400">SKU: {item.variant_sku}</p>
                          {/* Unit price added to cart */}
                          {item.unit_price > 0 && (
                            <p className="mt-1 text-xs font-semibold text-indigo-600">
                              NPR {Number(item.unit_price).toLocaleString()} each
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Quantity, Item Total, and Remove Button */}
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="block text-sm font-black text-slate-900">
                            NPR {Number(item.total_price || item.unit_price * item.quantity || 0).toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-500">Qty: {item.quantity}</span>
                        </div>

                        {/* Remove Option from Cart */}
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={removingId === item.id}
                          title="Remove item from cart"
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-200 text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 active:scale-95 disabled:opacity-50"
                        >
                          {removingId === item.id ? (
                            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                          ) : (
                            <TrashIcon />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Order Summary & Daraz-Style Checkout */}
              <div className="space-y-6">
                <form
                  onSubmit={handleCheckout}
                  className="rounded-3xl border p-6 space-y-5"
                  style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}
                >
                  <h2 className="text-lg font-black text-slate-900">Order Summary</h2>

                  {/* Calculations */}
                  {(() => {
                    const deliveryFee = isOutsideValley ? 1000 : 200;
                    const grandTotal = Number(totalAmount) + deliveryFee;
                    return (
                      <div className="space-y-2.5 text-sm text-slate-600">
                        <div className="flex justify-between">
                          <span>Subtotal ({itemCount} items)</span>
                          <span className="font-semibold text-slate-900">NPR {Number(totalAmount).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>
                            Delivery Fee ({isOutsideValley ? "Outside Valley" : "Inside Kathmandu Valley"})
                          </span>
                          <span className="font-bold text-slate-900">
                            NPR {deliveryFee.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-black text-slate-900">
                          <span>Total Amount</span>
                          <span className="text-indigo-600">NPR {grandTotal.toLocaleString()}</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Delivery Location Selection */}
                  <div className="pt-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Delivery Destination
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setIsOutsideValley(false)}
                        className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition-all ${
                          !isOutsideValley
                            ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-xs font-bold text-slate-900">Inside Valley</span>
                        <span className="text-[10px] text-slate-500">Kathmandu, Lalitpur, Bhaktapur</span>
                        <span className="text-xs font-extrabold text-indigo-600 mt-1">Rs. 200</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsOutsideValley(true)}
                        className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition-all ${
                          isOutsideValley
                            ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-xs font-bold text-slate-900">Outside Valley</span>
                        <span className="text-[10px] text-slate-500">All other districts</span>
                        <span className="text-xs font-extrabold text-amber-600 mt-1">Rs. 1,000</span>
                      </button>
                    </div>
                  </div>

                  {/* Delivery Inputs */}
                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Delivery Address
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Putalisadak, Kathmandu"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-sm outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contact Phone
                      </label>
                      <input
                        type="tel"
                        placeholder="98XXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-sm outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>

                  {/* Payment Options (Daraz Nepal style) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Payment Options
                    </label>
                    <div className="space-y-2">
                      {PAYMENT_METHODS.map((method) => {
                        const isSelected = paymentMethod === method.id;
                        return (
                          <div
                            key={method.id}
                            onClick={() => setPaymentMethod(method.id)}
                            className={`flex cursor-pointer items-center justify-between rounded-xl border p-2.5 transition-all text-xs ${
                              isSelected
                                ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 font-bold"
                                : "border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span>{method.icon}</span>
                              <span className="text-slate-900">{method.title}</span>
                            </div>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
                              {method.tag}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Buy / Place Order Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
                    style={{
                      background: paymentMethod.includes("COD")
                        ? "linear-gradient(135deg, #f85606 0%, #e04800 100%)" // Daraz orange
                        : "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                    }}
                  >
                    {loading ? (
                      <>
                        <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Placing Order...
                      </>
                    ) : (
                      `Place Order (NPR ${Number(totalAmount).toLocaleString()})`
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Empty Cart */}
          {!pageLoading && items.length === 0 && !orderReceipt && (
            <div
              className="rounded-3xl border-2 border-dashed p-16 text-center"
              style={{ borderColor: "var(--border-default)" }}
            >
              <div
                className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full text-3xl"
                style={{ background: "var(--surface-tertiary)" }}
              >
                🛒
              </div>
              <h3 className="text-xl font-bold text-slate-900">Your cart is empty</h3>
              <p className="mt-2 text-sm text-slate-500">
                Browse our catalog of 700+ tech products and click &ldquo;Add to Cart&rdquo; or &ldquo;Buy Now&rdquo;.
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg"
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
