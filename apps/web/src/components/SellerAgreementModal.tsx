"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuthRole } from "@/context/AuthRoleContext";

interface SellerAgreementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function SellerAgreementModal({ isOpen, onClose, onSuccess }: SellerAgreementModalProps) {
  const { isLoggedIn, becomeSellerAgreement } = useAuthRole();
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  async function handleConfirmSeller() {
    if (!agreementChecked) {
      setError("You must accept the 5% platform fee deduction.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await becomeSellerAgreement();
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to upgrade account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border animate-scale-in"
        style={{
          background: "var(--surface-primary)",
          borderColor: "var(--border-default)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between pb-4 border-b"
          style={{ borderColor: "var(--border-default)" }}
        >
          <div className="flex items-center gap-2">
            <span className="text-2xl">📝</span>
            <h3 className="text-lg font-extrabold" style={{ color: "var(--text-primary)" }}>
              Seller Agreement & Policy
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <div className="py-4 space-y-3 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          <p>
            Welcome to the BuyIt Seller Network. Before activating your seller capabilities, please review and agree to our seller commission terms:
          </p>

          <div
            className="rounded-xl p-4 space-y-2"
            style={{
              background: "rgba(99, 102, 241, 0.08)",
              border: "1px solid rgba(99, 102, 241, 0.2)",
            }}
          >
            <p className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
              💼 5% Platform Deduction Fee
            </p>
            <p style={{ color: "var(--text-primary)" }}>
              BuyIt charges a flat <strong>5% platform fee</strong> on the final sale price of each completed product transaction. You receive <strong>95%</strong> of the sale amount deposited directly to your registered payment method or digital wallet.
            </p>
            <ul className="list-disc pl-4 space-y-1" style={{ color: "var(--text-secondary)" }}>
              <li>No monthly storefront subscription fee</li>
              <li>Zero upfront listing costs</li>
              <li>Automatic invoice generation & buyer fraud protection</li>
              <li>Switch freely between Buyer and Seller modes at any time</li>
            </ul>
          </div>

          {!isLoggedIn && (
            <div
              className="rounded-xl p-3 text-xs font-medium"
              style={{
                background: "rgba(245, 158, 11, 0.1)",
                border: "1px solid rgba(245, 158, 11, 0.25)",
                color: "var(--text-primary)",
              }}
            >
              Please sign in or create a Buyer account first, then accept this agreement in <strong>Settings → Become a Seller</strong> (or right here after signing in).
            </div>
          )}

          {error && <p className="text-red-500 font-semibold">{error}</p>}

          {isLoggedIn && (
            <label className="flex items-start gap-3 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={agreementChecked}
                onChange={(e) => setAgreementChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <span className="font-semibold text-xs" style={{ color: "var(--text-primary)" }}>
                I have read and agree to the 5% platform deduction policy per completed sale on BuyIt.
              </span>
            </label>
          )}
        </div>

        <div
          className="flex items-center justify-end gap-3 pt-4 border-t"
          style={{ borderColor: "var(--border-default)" }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            style={{ color: "var(--text-secondary)" }}
          >
            Cancel
          </button>

          {isLoggedIn ? (
            <button
              type="button"
              onClick={handleConfirmSeller}
              disabled={!agreementChecked || loading}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md disabled:opacity-50"
              style={{ background: "var(--brand-600)" }}
            >
              {loading ? "Activating..." : "Accept & Activate Seller Account"}
            </button>
          ) : (
            <Link
              href="/login"
              onClick={onClose}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md"
              style={{ background: "var(--brand-600)" }}
            >
              Sign In / Register First →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
