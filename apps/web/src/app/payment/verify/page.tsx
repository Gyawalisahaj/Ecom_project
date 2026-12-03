"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyKhaltiPayment } from "@/lib/api";

function VerifyContent() {
  const searchParams = useSearchParams();
  const pidx = searchParams.get("pidx");
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [message, setMessage] = useState("Verifying Khalti transaction...");

  useEffect(() => {
    if (!pidx) {
      setStatus("error");
      setMessage("Missing payment identifier (pidx).");
      return;
    }

    verifyKhaltiPayment(pidx)
      .then((res) => {
        setStatus("success");
        setMessage(`Payment confirmed for Order #${res.order_id}.`);
      })
      .catch(() => {
        setStatus("error");
        setMessage("Payment verification failed or was cancelled.");
      });
  }, [pidx]);

  const isSuccess = status === "success";
  const isError = status === "error";

  return (
    <div
      className="w-full max-w-md rounded-2xl border p-10 text-center shadow-lg animate-scale-in"
      style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}
    >
      {/* Icon */}
      <div
        className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full"
        style={{
          background: isSuccess ? "#dcfce7" : isError ? "#fee2e2" : "var(--brand-50)",
        }}
      >
        {status === "verifying" ? (
          <svg className="h-7 w-7 animate-spin" style={{ color: "var(--brand-500)" }} fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : isSuccess ? (
          <svg className="h-8 w-8" style={{ color: "var(--accent-success)" }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        ) : (
          <svg className="h-8 w-8" style={{ color: "var(--accent-danger)" }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        )}
      </div>

      <h1 className="text-xl font-extrabold" style={{ color: "var(--text-primary)" }}>
        {status === "verifying" ? "Processing Payment" : isSuccess ? "Payment Successful" : "Payment Failed"}
      </h1>
      <p className="mt-3 text-sm" style={{ color: "var(--text-secondary)" }}>
        {message}
      </p>

      <div className="mt-8 flex flex-col gap-3">
        <Link
          href="/orders"
          className="rounded-xl px-5 py-3 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg"
          style={{ background: isSuccess ? "var(--accent-success)" : "var(--brand-600)" }}
        >
          View My Orders
        </Link>
        <Link
          href="/"
          className="rounded-xl border px-5 py-3 text-sm font-semibold transition-colors hover:shadow-sm"
          style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default function PaymentVerifyPage() {
  return (
    <main
      className="flex min-h-screen items-center justify-center px-4"
      style={{ background: "var(--surface-secondary)" }}
    >
      <Suspense
        fallback={
          <div
            className="w-full max-w-md rounded-2xl border p-10 text-center shadow-lg"
            style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}
          >
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full" style={{ background: "var(--brand-50)" }}>
              <svg className="h-7 w-7 animate-spin" style={{ color: "var(--brand-500)" }} fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
            <h1 className="text-xl font-extrabold" style={{ color: "var(--text-primary)" }}>Processing Payment</h1>
            <p className="mt-3 text-sm" style={{ color: "var(--text-secondary)" }}>Verifying transaction...</p>
          </div>
        }
      >
        <VerifyContent />
      </Suspense>
    </main>
  );
}
