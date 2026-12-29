"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { checkoutCart, initiateKhaltiPayment } from "@/lib/api";

export interface CheckoutItem {
  variantId?: number;
  productName: string;
  variantSku?: string;
  quantity: number;
  unitPrice: number;
  thumbnail?: string | null;
}

const PAYMENT_METHODS = [
  {
    id: "Cash on Delivery (COD)",
    title: "Cash on Delivery",
    subtitle: "Pay at doorstep",
    icon: "💵",
    tag: "Popular",
  },
  {
    id: "Khalti Wallet",
    title: "Khalti Wallet",
    subtitle: "Instant wallet pay",
    icon: "🟣",
    tag: "Digital",
  },
  {
    id: "eSewa Mobile Wallet",
    title: "eSewa Wallet",
    subtitle: "eSewa ID / QR",
    icon: "🟢",
    tag: "Instant",
  },
  {
    id: "ConnectIPS / Mobile Banking",
    title: "Mobile Banking",
    subtitle: "ConnectIPS / Banks",
    icon: "🏦",
    tag: "Bank",
  },
];

export function CheckoutModal({
  isOpen,
  onClose,
  items,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  items: CheckoutItem[];
  onSuccess?: (order: any) => void;
}) {
  const router = useRouter();
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [isOutsideValley, setIsOutsideValley] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState("Cash on Delivery (COD)");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderComplete, setOrderComplete] = useState<any>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  // Delivery Fee: Rs 200 inside Kathmandu Valley, Rs 1000 outside Kathmandu Valley
  const deliveryFee = isOutsideValley ? 1000 : 200;
  const grandTotal = subtotal + deliveryFee;

  async function handleConfirmOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!address.trim() || !phone.trim()) {
      setError("Please provide your delivery address and contact phone number.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const singleItem = items.length === 1 && items[0].variantId ? items[0] : null;

      const order = await checkoutCart(
        address,
        phone,
        selectedMethod,
        singleItem?.variantId,
        singleItem?.quantity || 1,
        isOutsideValley
      );

      if (selectedMethod === "Khalti Wallet") {
        try {
          const khaltiRes = await initiateKhaltiPayment(order.id);
          if (khaltiRes?.payment_url) {
            window.location.href = khaltiRes.payment_url;
            return;
          }
        } catch {
          // If sandbox/test keys are unconfigured, keep order in pending/processing
        }
      }

      setOrderComplete(order);
      if (onSuccess) onSuccess(order);
    } catch (err: any) {
      if (err.message?.includes("Unauthorized")) {
        router.push("/login");
      } else {
        setError(err.message || "Failed to place order");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => {
          if (!loading && !orderComplete) onClose();
        }}
      />

      {/* Wide Compact Modal Dialog (No Scrolling on Desktop) */}
      <div
        className="relative max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-3xl border shadow-2xl animate-scale-in"
        style={{
          background: "var(--surface-primary)",
          borderColor: "var(--border-default)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-3.5"
          style={{ borderColor: "var(--border-default)" }}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg text-white font-bold text-xs">
              B
            </div>
            <div>
              <h2 className="text-base font-bold leading-tight" style={{ color: "var(--text-primary)" }}>
                {orderComplete ? "Order Confirmed!" : "Express Checkout & Payment"}
              </h2>
              <p className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>
                Secure checkout powered by BuyIt Nepal
              </p>
            </div>
          </div>
          {!loading && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{ color: "var(--text-secondary)" }}
            >
              ✕
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          {orderComplete ? (
            /* Order Success View */
            <div className="py-4 max-w-md mx-auto text-center animate-scale-in">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl">
                🎉
              </div>
              <h3 className="text-xl font-black" style={{ color: "var(--text-primary)" }}>
                Order #{orderComplete.id} Placed!
              </h3>
              <p className="mt-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                Thank you for your purchase. We are preparing your package for delivery.
              </p>

              <div
                className="mt-5 rounded-2xl border p-4 text-left text-xs space-y-2"
                style={{
                  background: "var(--surface-secondary)",
                  borderColor: "var(--border-default)",
                }}
              >
                <div className="flex justify-between font-semibold">
                  <span style={{ color: "var(--text-secondary)" }}>Payment Method:</span>
                  <span className="text-indigo-600 dark:text-indigo-400">{selectedMethod}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span style={{ color: "var(--text-secondary)" }}>Total Amount:</span>
                  <span className="font-extrabold" style={{ color: "var(--text-primary)" }}>
                    NPR {Number(orderComplete.total_amount).toLocaleString()}
                  </span>
                </div>
                <div
                  className="flex justify-between pt-2 border-t"
                  style={{ borderColor: "var(--border-default)", color: "var(--text-secondary)" }}
                >
                  <span>Delivery to:</span>
                  <span className="font-medium">{address}</span>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <Link
                  href="/orders"
                  className="flex-1 rounded-xl py-3 text-center text-xs font-bold text-white shadow-md transition-all hover:shadow-lg"
                  style={{ background: "var(--brand-600)" }}
                  onClick={onClose}
                >
                  Track in My Orders
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border py-3 text-xs font-semibold"
                  style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            /* 2-Column No-Scroll Checkout Form */
            <form onSubmit={handleConfirmOrder} className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              {/* LEFT COLUMN: Item Preview & Delivery Details */}
              <div className="space-y-4">
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-900 p-2.5 text-xs font-semibold text-red-600 dark:text-red-400">
                    {error}
                  </div>
                )}

                {/* Compact Order Items Preview */}
                <div>
                  <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-tertiary)" }}>
                    Order Item ({items.length})
                  </h3>
                  <div
                    className="divide-y rounded-2xl border p-2.5 max-h-28 overflow-y-auto"
                    style={{
                      background: "var(--surface-secondary)",
                      borderColor: "var(--border-default)",
                    }}
                  >
                    {items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between py-1.5 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt={item.productName}
                              className="h-9 w-9 rounded-lg object-contain bg-white border p-0.5 shrink-0"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border text-xs shrink-0">
                              📦
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-bold" style={{ color: "var(--text-primary)" }}>
                              {item.productName}
                            </p>
                            <p className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>
                              Qty: {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="font-extrabold shrink-0 ml-2" style={{ color: "var(--text-primary)" }}>
                          NPR {(item.unitPrice * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Location Selector */}
                <div>
                  <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-tertiary)" }}>
                    Delivery Zone & Address
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5 mb-3">
                    <button
                      type="button"
                      onClick={() => setIsOutsideValley(false)}
                      className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition-all ${
                        !isOutsideValley
                          ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-600/20"
                          : "hover:border-indigo-300"
                      }`}
                      style={{
                        borderColor: !isOutsideValley ? "var(--brand-600)" : "var(--border-default)",
                        background: !isOutsideValley ? undefined : "var(--surface-secondary)",
                      }}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-extrabold" style={{ color: "var(--text-primary)" }}>
                          Inside Valley
                        </span>
                        <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">Rs. 200</span>
                      </div>
                      <span className="text-[10px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
                        Kathmandu, Lalitpur, Bhaktapur
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsOutsideValley(true)}
                      className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition-all ${
                        isOutsideValley
                          ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-600/20"
                          : "hover:border-indigo-300"
                      }`}
                      style={{
                        borderColor: isOutsideValley ? "var(--brand-600)" : "var(--border-default)",
                        background: isOutsideValley ? undefined : "var(--surface-secondary)",
                      }}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-extrabold" style={{ color: "var(--text-primary)" }}>
                          Outside Valley
                        </span>
                        <span className="text-xs font-black text-amber-600 dark:text-amber-400">Rs. 1,000</span>
                      </div>
                      <span className="text-[10px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
                        Other districts / provinces
                      </span>
                    </button>
                  </div>

                  {/* Address & Phone inputs */}
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                        Full Delivery Address
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. New Baneshwor, Kathmandu, Ward 10"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                        className="w-full rounded-xl border px-3 py-2 text-xs outline-none transition focus:border-indigo-600"
                        style={{
                          background: "var(--surface-secondary)",
                          borderColor: "var(--border-default)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                        Contact Phone (for Courier)
                      </label>
                      <input
                        type="tel"
                        placeholder="98XXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        className="w-full rounded-xl border px-3 py-2 text-xs outline-none transition focus:border-indigo-600"
                        style={{
                          background: "var(--surface-secondary)",
                          borderColor: "var(--border-default)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: 2x2 Payment Methods, Summary & Confirm */}
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-tertiary)" }}>
                      Select Payment Method
                    </h3>
                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                      100% Secure
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {PAYMENT_METHODS.map((method) => {
                      const isSelected = selectedMethod === method.id;
                      return (
                        <div
                          key={method.id}
                          onClick={() => setSelectedMethod(method.id)}
                          className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3 transition-all duration-150 ${
                            isSelected
                              ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-600/20 shadow-xs"
                              : "hover:border-indigo-300"
                          }`}
                          style={{
                            borderColor: isSelected ? "var(--brand-600)" : "var(--border-default)",
                            background: isSelected ? undefined : "var(--surface-secondary)",
                          }}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xl">{method.icon}</span>
                            <div
                              className={`flex h-4 w-4 items-center justify-center rounded-full border transition-all ${
                                isSelected ? "border-indigo-600 bg-indigo-600" : "border-slate-300 bg-white dark:bg-slate-800"
                              }`}
                            >
                              {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                            </div>
                          </div>
                          <div>
                            <p className="font-bold text-xs leading-tight" style={{ color: "var(--text-primary)" }}>
                              {method.title}
                            </p>
                            <p className="text-[10px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
                              {method.subtitle}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Total Calculation */}
                <div
                  className="rounded-2xl border p-3.5 space-y-1.5 text-xs"
                  style={{
                    background: "var(--surface-secondary)",
                    borderColor: "var(--border-default)",
                  }}
                >
                  <div className="flex justify-between" style={{ color: "var(--text-secondary)" }}>
                    <span>Subtotal</span>
                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                      NPR {subtotal.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between" style={{ color: "var(--text-secondary)" }}>
                    <span>
                      Delivery ({isOutsideValley ? "Outside Valley" : "Kathmandu Valley"})
                    </span>
                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                      NPR {deliveryFee.toLocaleString()}
                    </span>
                  </div>
                  <div
                    className="flex justify-between border-t pt-2 text-sm font-black"
                    style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                  >
                    <span>Total Payable</span>
                    <span className="text-indigo-600 dark:text-indigo-400">
                      NPR {grandTotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-60"
                  style={{
                    background: selectedMethod.includes("COD")
                      ? "linear-gradient(135deg, #f85606 0%, #e04800 100%)"
                      : "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                  }}
                >
                  {loading ? (
                    <>
                      <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Processing Order...
                    </>
                  ) : (
                    `Confirm Order (NPR ${grandTotal.toLocaleString()})`
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
