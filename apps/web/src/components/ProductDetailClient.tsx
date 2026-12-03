"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Product, ProductReview, ProductVariant } from "@/types/catalog";
import { addToCart, getProductById, getProductReviews, submitProductReview, getRecommendations, logProductInteraction, searchProducts, RecommendedProduct } from "@/lib/api";
import { CheckoutModal } from "./CheckoutModal";

function formatPrice(price: string | number): string {
  return `NPR ${Number(price).toLocaleString("en-NP")}`;
}

function ChevronLeftIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
    </svg>
  );
}

export function ProductDetailClient({
  product: initialProduct = null,
  productId,
  productName,
}: {
  product?: Product | null;
  productId?: string | number;
  productName?: string;
}) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(initialProduct);
  const [loadingProduct, setLoadingProduct] = useState<boolean>(!initialProduct);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    initialProduct?.variants?.[0] || null
  );
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [recommendations, setRecommendations] = useState<RecommendedProduct[]>([]);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [activeInfoTab, setActiveInfoTab] = useState<"specs" | "description">("specs");
  const [descExpanded, setDescExpanded] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  // Fetch product on client side if initialProduct is null
  useEffect(() => {
    if (!product && productId) {
      setLoadingProduct(true);
      getProductById(productId, productName)
        .then((data) => {
          if (data) {
            setProduct(data);
            setSelectedVariant(data.variants?.[0] || null);
            const primIdx = data.images?.findIndex((img) => img.is_primary) ?? 0;
            if (primIdx >= 0) setSelectedImage(primIdx);
          }
        })
        .catch(async (err) => {
          // Fallback to search index if productId is a search/recommendation hash
          try {
            const searchRes = await searchProducts(productName || String(productId), 1);
            const hit = searchRes?.hits?.[0];
            if (hit) {
              const fallbackProduct: Product = {
                id: Number(hit.id) || 0,
                name: hit.name,
                slug: hit.slug || String(hit.id),
                category: { id: 0, name: hit.category || "Electronics", slug: "electronics" },
                brand: { id: 0, name: hit.brand || "BuyIt", slug: "buyit" },
                description: hit.description || "",
                base_price: String(hit.base_price || 0),
                specifications: hit.specifications || {},
                variants: [],
                images: hit.thumbnail
                  ? [{ id: "1", url: hit.thumbnail, alt_text: hit.name, is_primary: true, display_order: 0 }]
                  : [],
                created_at: new Date().toISOString(),
              };
              setProduct(fallbackProduct);
              return;
            }
          } catch {}
          console.error("Error loading product:", err);
        })
        .finally(() => setLoadingProduct(false));
    }
  }, [productId, productName]); // depend on productId & productName

  // Load recommendations & reviews when product is available
  useEffect(() => {
    if (product?.name && product?.id) {
      getRecommendations(product.name, 4)
        .then(setRecommendations)
        .catch(() => {});
      logProductInteraction(String(product.id), "view").catch(() => {});

      if (product.reviews && product.reviews.length > 0) {
        setReviews(product.reviews);
      } else {
        getProductReviews(product.id)
          .then((data) => {
            if (Array.isArray(data)) setReviews(data);
          })
          .catch(() => {});
      }
    }
  }, [product?.id, product?.name]);

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product?.id) return;
    if (!reviewComment.trim()) {
      setReviewError("Please enter your comment or review text.");
      return;
    }

    setSubmittingReview(true);
    setReviewError("");
    setReviewSuccess("");

    try {
      const newReview = await submitProductReview(
        product.id,
        reviewRating,
        reviewTitle,
        reviewComment
      );
      setReviews((prev) => [newReview, ...prev]);
      setReviewSuccess("Thank you! Your verified review has been published.");
      setReviewTitle("");
      setReviewComment("");
      setReviewRating(5);
    } catch (err: any) {
      setReviewError(err.message || "Failed to submit review. Please ensure you are logged in.");
    } finally {
      setSubmittingReview(false);
    }
  }

  const images = product?.images || [];
  const activeImageUrl = images[selectedImage]?.url || images[0]?.url;
  const activePrice = selectedVariant?.price_override || product?.base_price || 0;
  const variants = product?.variants || [];
  const specs = product?.specifications || {};

  async function handleAdd() {
    if (!selectedVariant) return;
    setLoading(true);
    try {
      await addToCart(selectedVariant.id, 1);
      if (product) {
        logProductInteraction(String(product.id), "cart").catch(() => {});
      }
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }

  if (loadingProduct) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12 animate-fade-in">
        <div className="skeleton aspect-square w-full rounded-2xl" />
        <div className="space-y-4">
          <div className="skeleton h-6 w-1/4 rounded" />
          <div className="skeleton h-10 w-3/4 rounded" />
          <div className="skeleton h-8 w-1/3 rounded" />
          <div className="skeleton h-24 w-full rounded" />
          <div className="skeleton h-14 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="rounded-2xl border p-12 text-center animate-fade-in"
        style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}
      >
        <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
          Product Not Found
        </h2>
        <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
          This product could not be loaded. Please return to the catalog.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow"
          style={{ background: "var(--brand-600)" }}
        >
          Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm" style={{ color: "var(--text-tertiary)" }}>
        <Link href="/" className="flex items-center gap-1 transition-colors hover:underline" style={{ color: "var(--text-secondary)" }}>
          <ChevronLeftIcon />
          Home
        </Link>
        <span>/</span>
        <span>{product.category?.name || "Category"}</span>
        <span>/</span>
        <span style={{ color: "var(--text-primary)" }}>{product.brand?.name || "Brand"}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Left — Image Gallery */}
        <div className="space-y-4">
          <div
            className="overflow-hidden rounded-2xl border flex items-center justify-center p-6"
            style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}
          >
            {activeImageUrl ? (
              <img
                src={activeImageUrl}
                alt={product.name}
                className="max-h-[420px] w-full object-contain transition-transform duration-300 hover:scale-105"
              />
            ) : (
              <div
                className="flex aspect-square items-center justify-center"
                style={{ background: "var(--surface-tertiary)", color: "var(--text-tertiary)" }}
              >
                <svg className="h-16 w-16" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5a1.5 1.5 0 0 0 1.5-1.5V5.25a1.5 1.5 0 0 0-1.5-1.5H3.75a1.5 1.5 0 0 0-1.5 1.5v14.25a1.5 1.5 0 0 0 1.5 1.5Z" />
                </svg>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={img.id || i}
                  onClick={() => setSelectedImage(i)}
                  className="h-18 w-18 flex-shrink-0 overflow-hidden rounded-xl border-2 p-1 transition-all"
                  style={{
                    borderColor: i === selectedImage ? "var(--brand-600)" : "var(--border-default)",
                    opacity: i === selectedImage ? 1 : 0.6,
                    background: "var(--surface-primary)",
                  }}
                >
                  <img src={img.url} alt={img.alt_text || product.name} className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right — Product Info */}
        <div className="flex flex-col">
          {/* Brand & Category */}
          <div className="mb-3 flex items-center gap-2">
            {product.brand?.name && (
              <span
                className="rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-wider"
                style={{ background: "var(--brand-50)", color: "var(--brand-700)" }}
              >
                {product.brand.name}
              </span>
            )}
            {product.category?.name && (
              <span
                className="rounded-lg px-3 py-1 text-xs font-semibold"
                style={{ background: "var(--surface-tertiary)", color: "var(--text-secondary)" }}
              >
                {product.category.name}
              </span>
            )}
          </div>

          <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl" style={{ color: "var(--text-primary)" }}>
            {product.name}
          </h1>

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold" style={{ color: "var(--text-primary)" }}>
              {formatPrice(activePrice)}
            </span>
            <span
              className="rounded-lg px-2.5 py-1 text-xs font-semibold"
              style={{ background: "#dcfce7", color: "#166534" }}
            >
              In Stock & Ready to Ship
            </span>
          </div>

          {/* Trust Badges */}
          <div
            className="mt-6 flex flex-wrap gap-4 rounded-xl border p-4"
            style={{ borderColor: "var(--border-default)", background: "var(--surface-secondary)" }}
          >
            {[
              { icon: <ShieldIcon />, text: "1 Year Official Warranty" },
              { icon: <TruckIcon />, text: "Nationwide Fast Delivery" },
              { icon: <CheckIcon />, text: "100% Genuine Guaranteed" },
            ].map((badge) => (
              <div key={badge.text} className="flex items-center gap-2 text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                <span style={{ color: "var(--accent-success)" }}>{badge.icon}</span>
                {badge.text}
              </div>
            ))}
          </div>

          {/* Variant Selector */}
          {variants.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                Configuration
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const label = Object.values(variant.attributes || {}).join(" / ") || variant.sku;
                  const active = selectedVariant?.id === variant.id;
                  const inStock = (variant.stock_quantity ?? 0) > 0;
                  return (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      disabled={!inStock}
                      className="rounded-xl border-2 px-4 py-2.5 text-sm font-medium transition-all duration-200 disabled:opacity-40"
                      style={{
                        borderColor: active ? "var(--brand-600)" : "var(--border-default)",
                        background: active ? "var(--brand-50)" : "var(--surface-primary)",
                        color: active ? "var(--brand-700)" : "var(--text-primary)",
                      }}
                    >
                      {label}
                      <span className="ml-2 text-xs" style={{ color: "var(--text-tertiary)" }}>
                        ({inStock ? `${variant.stock_quantity} available` : "Out of stock"})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Buy Now & Add to Cart Actions (Daraz Nepal style) */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            {/* Direct Buy Now button */}
            <button
              onClick={() => setShowBuyModal(true)}
              disabled={!selectedVariant || (selectedVariant?.stock_quantity ?? 0) < 1}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-4 text-base font-bold text-white shadow-lg transition-all duration-200 hover:shadow-xl active:scale-[0.98] disabled:opacity-50"
              style={{
                background: "linear-gradient(135deg, #f85606 0%, #e04800 100%)", // Daraz vibrant orange
              }}
            >
              <span>⚡ Buy Now</span>
            </button>

            {/* Add to Cart button */}
            <button
              onClick={handleAdd}
              disabled={!selectedVariant || (selectedVariant?.stock_quantity ?? 0) < 1 || loading}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold text-white shadow-lg transition-all duration-200 hover:shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:shadow-none"
              style={{ background: added ? "var(--accent-success)" : "var(--brand-600)" }}
            >
              {loading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Adding...
                </>
              ) : added ? (
                <>
                  <CheckIcon />
                  Added to Cart!
                </>
              ) : (
                "🛒 Add to Cart"
              )}
            </button>

            {/* View Cart link */}
            <Link
              href="/cart"
              className="flex items-center justify-center rounded-2xl border px-5 py-4 text-sm font-semibold transition-all hover:bg-slate-50 hover:shadow-sm"
              style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
            >
              Cart
            </Link>
          </div>
        </div>
      </div>

      {/* Compact Tabbed Description & Technical Specifications */}
      {(product.description || Object.keys(specs).length > 0) && (() => {
        const hasSpecs = Object.keys(specs).length > 0;
        const hasDesc = Boolean(product.description);
        const currentTab =
          activeInfoTab === "specs" && hasSpecs
            ? "specs"
            : activeInfoTab === "description" && hasDesc
            ? "description"
            : hasSpecs
            ? "specs"
            : "description";

        return (
          <section
            className="mt-8 rounded-2xl border shadow-sm overflow-hidden"
            style={{
              background: "var(--surface-primary)",
              borderColor: "var(--border-default)",
            }}
          >
            {/* Compact Tab Header */}
            <div
              className="flex items-center gap-1 border-b px-4 pt-3"
              style={{ borderColor: "var(--border-default)", background: "var(--surface-secondary)" }}
            >
              {hasSpecs && (
                <button
                  type="button"
                  onClick={() => setActiveInfoTab("specs")}
                  className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors ${
                    currentTab === "specs"
                      ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                      : "border-transparent hover:text-indigo-500"
                  }`}
                  style={{ color: currentTab === "specs" ? undefined : "var(--text-secondary)" }}
                >
                  Technical Specifications ({Object.keys(specs).length})
                </button>
              )}
              {hasDesc && (
                <button
                  type="button"
                  onClick={() => setActiveInfoTab("description")}
                  className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors ${
                    currentTab === "description"
                      ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                      : "border-transparent hover:text-indigo-500"
                  }`}
                  style={{ color: currentTab === "description" ? undefined : "var(--text-secondary)" }}
                >
                  Product Description
                </button>
              )}
            </div>

            {/* Tab Body */}
            <div className="p-4 sm:p-5">
              {currentTab === "specs" && hasSpecs && (
                <dl
                  className="divide-y overflow-hidden rounded-xl border"
                  style={{ borderColor: "var(--border-default)" }}
                >
                  {Object.entries(specs).map(([key, val], i) => (
                    <div
                      key={key}
                      className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-1 sm:gap-4 px-3.5 py-2 text-xs items-baseline"
                      style={{
                        background: i % 2 === 0 ? "var(--surface-primary)" : "var(--surface-secondary)",
                      }}
                    >
                      <dt
                        className="font-semibold uppercase shrink-0"
                        style={{ color: "var(--text-tertiary)", fontSize: "0.7rem" }}
                      >
                        {key}
                      </dt>
                      <dd
                        className="font-medium break-words"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {String(val)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {currentTab === "description" && hasDesc && (
                <div>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      descExpanded ? "" : "line-clamp-4"
                    }`}
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {product.description}
                  </p>
                  {product.description.length > 240 && (
                    <button
                      type="button"
                      onClick={() => setDescExpanded(!descExpanded)}
                      className="mt-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {descExpanded ? "Show less ▲" : "Read more ▼"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {/* Customer Reviews & Comments Section inside Product Detail Card */}
      <section
        className="mt-12 rounded-3xl p-6 sm:p-8 border shadow-sm"
        style={{
          background: "var(--surface-primary)",
          borderColor: "var(--border-default)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6" style={{ borderColor: "var(--border-default)" }}>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">⭐</span>
              <h2 className="text-xl font-extrabold" style={{ color: "var(--text-primary)" }}>
                Ratings & Customer Reviews
              </h2>
            </div>
            <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
              Verified customer experiences and ratings for {product.name}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="flex items-center gap-1 text-amber-500 font-extrabold text-xl">
                <span>★</span>
                <span>
                  {reviews.length > 0
                    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
                    : "5.0"}
                </span>
                <span className="text-xs text-slate-400 font-normal">/ 5.0</span>
              </div>
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>
        </div>

        {/* Write a Review / Comment Form */}
        <form onSubmit={handleReviewSubmit} className="mt-6 rounded-2xl p-5 border" style={{ background: "var(--surface-secondary)", borderColor: "var(--border-default)" }}>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--text-primary)" }}>
            Leave a Comment & Review
          </h3>

          {reviewSuccess && (
            <div className="mb-4 rounded-xl p-3 text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              {reviewSuccess}
            </div>
          )}

          {reviewError && (
            <div className="mb-4 rounded-xl p-3 text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
              {reviewError}
            </div>
          )}

          {/* Star selector */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
              Your Rating:
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={`text-xl transition-transform hover:scale-125 ${
                    star <= reviewRating ? "text-amber-500" : "text-slate-300 dark:text-slate-700"
                  }`}
                >
                  ★
                </button>
              ))}
              <span className="text-xs font-bold ml-2 text-amber-600 dark:text-amber-400">
                {reviewRating} of 5 Stars
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="Review title (e.g. Excellent battery life & great build quality)"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              className="w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none"
              style={{
                background: "var(--surface-primary)",
                borderColor: "var(--border-default)",
                color: "var(--text-primary)",
              }}
            />

            <textarea
              rows={3}
              placeholder="Share your detailed feedback, performance review, or comments about this product..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              required
              className="w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none"
              style={{
                background: "var(--surface-primary)",
                borderColor: "var(--border-default)",
                color: "var(--text-primary)",
              }}
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submittingReview}
                className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md disabled:opacity-50 transition-all hover:shadow-lg active:scale-95"
                style={{ background: "var(--brand-600)" }}
              >
                {submittingReview ? "Submitting..." : "Post Review / Comment"}
              </button>
            </div>
          </div>
        </form>

        {/* List of customer reviews */}
        <div className="mt-8 space-y-4">
          {reviews.length === 0 ? (
            <div className="p-8 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
              No customer reviews yet. Be the first to share your experience with this device!
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-4 rounded-2xl border"
                style={{ background: "var(--surface-secondary)", borderColor: "var(--border-default)" }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                      {rev.user_name?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                        {rev.user_name || "Verified Buyer"}
                      </p>
                      <div className="flex items-center gap-1 text-amber-500 text-xs">
                        {"★".repeat(rev.rating)}
                        {"☆".repeat(5 - rev.rating)}
                      </div>
                    </div>
                  </div>

                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold">
                    ✓ Verified Purchase
                  </span>
                </div>

                {rev.title && (
                  <h4 className="text-xs font-bold mt-2" style={{ color: "var(--text-primary)" }}>
                    {rev.title}
                  </h4>
                )}

                <p className="text-xs mt-1 leading-relaxed whitespace-pre-line" style={{ color: "var(--text-secondary)" }}>
                  {rev.comment}
                </p>

                <p className="text-[10px] mt-2 opacity-60" style={{ color: "var(--text-tertiary)" }}>
                  {new Date(rev.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Daraz-style Recommended Products Section */}
      {recommendations.length > 0 && (
        <section className="mt-16 animate-fade-in-up">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-4" style={{ borderColor: "var(--border-default)" }}>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg">✨</span>
                <h2 className="text-xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>
                  People Also Viewed & Recommended Pairings
                </h2>
              </div>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                Similar genuine gadgets and accessories frequently bought together on BuyIt
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              AI Smart Match
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {recommendations.map((rec, i) => (
              <Link
                key={rec.id}
                href={`/products/${encodeURIComponent(rec.id)}?name=${encodeURIComponent(rec.title)}`}
                onClick={() => logProductInteraction(rec.id, "view")}
                className="group flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-fade-in-up"
                style={{
                  borderColor: "var(--border-default)",
                  background: "var(--surface-primary)",
                  animationDelay: `${i * 60}ms`,
                }}
              >
                {/* Product Thumbnail */}
                <div className="aspect-square overflow-hidden p-4 relative" style={{ background: "var(--surface-tertiary)" }}>
                  {rec.thumbnail ? (
                    <img
                      src={rec.thumbnail}
                      alt={rec.title}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs font-medium" style={{ color: "var(--text-tertiary)" }}>
                      No Image
                    </div>
                  )}

                  {rec.category && (
                    <span className="absolute top-2 left-2 rounded-md bg-black/60 backdrop-blur-xs px-2 py-0.5 text-[10px] font-semibold text-white">
                      {rec.category}
                    </span>
                  )}
                </div>

                {/* Info Card */}
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <h3 className="line-clamp-2 text-xs sm:text-sm font-semibold group-hover:text-indigo-600 transition-colors" style={{ color: "var(--text-primary)" }}>
                    {rec.title}
                  </h3>

                  <div className="mt-3 pt-2 border-t flex items-center justify-between" style={{ borderColor: "var(--border-default)" }}>
                    <p className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                      {rec.price}
                    </p>
                    <span className="text-[11px] font-bold text-slate-400 group-hover:text-indigo-500">
                      View →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Daraz-Style Checkout & Payment Modal */}
      {selectedVariant && (
        <CheckoutModal
          isOpen={showBuyModal}
          onClose={() => setShowBuyModal(false)}
          items={[
            {
              variantId: selectedVariant.id,
              productName: product.name,
              variantSku: selectedVariant.sku,
              quantity: 1,
              unitPrice: Number(activePrice),
              thumbnail: activeImageUrl,
            },
          ]}
        />
      )}
    </div>
  );
}
