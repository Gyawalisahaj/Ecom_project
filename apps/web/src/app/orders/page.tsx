"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getOrderHistory } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  pending: { bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
  confirmed: { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
  shipped: { bg: "#e0e7ff", text: "#3730a3", dot: "#6366f1" },
  delivered: { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
  cancelled: { bg: "#fee2e2", text: "#991b1b", dot: "#ef4444" },
};

function getStatusStyle(status: string) {
  return STATUS_STYLES[status?.toLowerCase()] || STATUS_STYLES.pending;
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrderHistory()
      .then((data) => { setOrders(data.results || data); setLoading(false); })
      .catch(() => router.push("/login"));
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 animate-fade-in-up">
          {/* Header */}
          <div className="mb-8">
            <Link href="/" className="inline-flex items-center gap-1 text-sm font-medium transition-colors hover:underline" style={{ color: "var(--brand-600)" }}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
              Back to Store
            </Link>
            <h1 className="mt-3 text-3xl font-extrabold" style={{ color: "var(--text-primary)" }}>
              Order History
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
              Track and manage your orders
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-32 w-full rounded-2xl" />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && orders.length === 0 && (
            <div
              className="rounded-2xl border-2 border-dashed p-16 text-center"
              style={{ borderColor: "var(--border-default)" }}
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full" style={{ background: "var(--surface-tertiary)" }}>
                <svg className="h-8 w-8" style={{ color: "var(--text-tertiary)" }} fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0-3-3m3 3 3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>No orders yet</h3>
              <p className="mt-2 text-sm" style={{ color: "var(--text-tertiary)" }}>
                When you place orders, they&apos;ll appear here.
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-md"
                style={{ background: "var(--brand-600)" }}
              >
                Start Shopping
              </Link>
            </div>
          )}

          {/* Orders List */}
          {!loading && orders.length > 0 && (
            <div className="space-y-5">
              {orders.map((order, i) => {
                const style = getStatusStyle(order.status);
                return (
                  <div
                    key={order.id}
                    className="overflow-hidden rounded-2xl border transition-all hover:shadow-md animate-fade-in-up"
                    style={{
                      borderColor: "var(--border-default)",
                      background: "var(--surface-primary)",
                      animationDelay: `${i * 80}ms`,
                    }}
                  >
                    {/* Order Header */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4" style={{ borderColor: "var(--border-default)" }}>
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold"
                          style={{ background: "var(--brand-50)", color: "var(--brand-700)" }}
                        >
                          #{order.id}
                        </div>
                        <div>
                          <p className="font-bold" style={{ color: "var(--text-primary)" }}>Order #{order.id}</p>
                          <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>{order.shipping_address}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold uppercase"
                          style={{ background: style.bg, color: style.text }}
                        >
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: style.dot }} />
                          {order.status}
                        </span>
                        <span className="text-lg font-extrabold" style={{ color: "var(--text-primary)" }}>
                          NPR {Number(order.total_amount).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="px-6 py-4">
                      <ul className="space-y-2">
                        {order.items?.map((item: any) => (
                          <li key={item.id} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <span
                                className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold"
                                style={{ background: "var(--surface-tertiary)", color: "var(--text-secondary)" }}
                              >
                                {item.quantity}×
                              </span>
                              <span style={{ color: "var(--text-primary)" }}>{item.product_name}</span>
                              <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>({item.variant_sku})</span>
                            </div>
                            <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                              NPR {Number(item.price_at_purchase).toLocaleString()}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
