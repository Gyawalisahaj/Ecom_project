"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSellerProduct, uploadProductImageToR2 } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function NewSellerProductPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("1");
  const [brandId, setBrandId] = useState("1");
  const [basePrice, setBasePrice] = useState("");
  const [sku, setSku] = useState("");
  const [stock, setStock] = useState("10");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      let imageUrl = "";
      if (file) {
        imageUrl = await uploadProductImageToR2(file);
      }

      await createSellerProduct({
        name,
        category: Number(categoryId),
        brand: Number(brandId),
        base_price: basePrice,
        sku,
        stock_quantity: Number(stock),
        description,
        specifications: {},
        image_url: imageUrl,
      });

      router.push("/");
    } catch (err: any) {
      setError(err.message || "Failed to publish product");
    } finally {
      setSubmitting(false);
    }
  }

  function InputField({
    label,
    type = "text",
    placeholder,
    value,
    onChange,
    required = false,
  }: {
    label: string;
    type?: string;
    placeholder: string;
    value: string;
    onChange: (v: string) => void;
    required?: boolean;
  }) {
    return (
      <div>
        <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
          {label}
        </label>
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors"
          style={{ borderColor: "var(--border-default)", background: "var(--surface-secondary)" }}
          onFocus={(e) => (e.target.style.borderColor = "var(--brand-500)")}
          onBlur={(e) => (e.target.style.borderColor = "var(--border-default)")}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 animate-fade-in-up">
          <div className="mb-8">
            <Link href="/" className="inline-flex items-center gap-1 text-sm font-medium transition-colors hover:underline" style={{ color: "var(--brand-600)" }}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
              Back to Store
            </Link>
            <h1 className="mt-3 text-3xl font-extrabold" style={{ color: "var(--text-primary)" }}>
              Publish New Product
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
              List your product on BuyIt marketplace
            </p>
          </div>

          <div
            className="rounded-2xl border p-6 sm:p-8"
            style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}
          >
            {error && (
              <div
                className="mb-6 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium animate-scale-in"
                style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}
              >
                <svg className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <InputField label="Product Name" placeholder="e.g., ASUS ROG Zephyrus G14" value={name} onChange={setName} required />

              <div className="grid grid-cols-2 gap-4">
                <InputField label="Category ID" type="number" placeholder="1" value={categoryId} onChange={setCategoryId} required />
                <InputField label="Brand ID" type="number" placeholder="1" value={brandId} onChange={setBrandId} required />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <InputField label="Base Price (NPR)" type="number" placeholder="150000" value={basePrice} onChange={setBasePrice} required />
                <InputField label="SKU" placeholder="ROG-G14-001" value={sku} onChange={setSku} required />
                <InputField label="Stock Qty" type="number" placeholder="10" value={stock} onChange={setStock} required />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Description
                </label>
                <textarea
                  placeholder="Describe your product..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl border p-3 text-sm outline-none transition-colors resize-none"
                  style={{ borderColor: "var(--border-default)", background: "var(--surface-secondary)" }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--brand-500)")}
                  onBlur={(e) => (e.target.style.borderColor = "var(--border-default)")}
                />
              </div>

              {/* File Upload */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                  Product Image
                </label>
                <div
                  className="rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer"
                  style={{ borderColor: "var(--border-default)" }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="product-image"
                  />
                  <label htmlFor="product-image" className="cursor-pointer">
                    <svg className="mx-auto h-10 w-10 mb-2" style={{ color: "var(--text-tertiary)" }} fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                    </svg>
                    <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                      {file ? file.name : "Click to upload an image"}
                    </p>
                    <p className="mt-1 text-xs" style={{ color: "var(--text-tertiary)" }}>
                      PNG, JPG, WebP up to 10MB
                    </p>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
                style={{ background: "var(--brand-600)" }}
              >
                {submitting ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Publishing...
                  </>
                ) : (
                  "Publish Product"
                )}
              </button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
