"use client";

import { useEffect, useState } from "react";
import { Product } from "@/types/catalog";
import { getProducts, searchProducts } from "@/lib/api";
import { CardItem, ProductCard } from "./ProductCard";

function SearchIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
  );
}

function SpinnerIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={`animate-spin ${className}`} style={style} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

const CATEGORIES = [
  "All Products",
  "Laptops",
  "Apple",
  "Smartphones",
  "Desktops",
  "Accessories",
];

export function CatalogBrowser({ initialProducts = [] }: { initialProducts?: Product[] }) {
  const [productsList, setProductsList] = useState<Product[]>(initialProducts);
  const [query, setQuery] = useState("");
  const [searchHits, setSearchHits] = useState<CardItem[] | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState(initialProducts.length === 0);
  const [activeCategory, setActiveCategory] = useState<string>("All Products");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loadingMore, setLoadingMore] = useState(false);

  // Load products when activeCategory changes or initial mount
  useEffect(() => {
    setIsLoadingProducts(true);
    setPage(1);
    const catParam = activeCategory === "All Products" ? undefined : activeCategory;

    getProducts(1, 24, catParam)
      .then((data) => {
        if (data?.results) {
          setProductsList(data.results);
          setTotalCount(data.count || data.results.length);
        }
      })
      .catch((err) => console.error("Failed to load products:", err))
      .finally(() => setIsLoadingProducts(false));
  }, [activeCategory]);

  // Load More function
  async function handleLoadMore() {
    setLoadingMore(true);
    const nextPage = page + 1;
    const catParam = activeCategory === "All Products" ? undefined : activeCategory;

    try {
      const data = await getProducts(nextPage, 24, catParam);
      if (data?.results && data.results.length > 0) {
        setProductsList((prev) => [...prev, ...data.results]);
        setPage(nextPage);
      }
    } catch (err) {
      console.error("Load more error:", err);
    } finally {
      setLoadingMore(false);
    }
  }

  // Normalize Django products into CardItem format
  const defaultItems: CardItem[] = productsList.map((p) => {
    const primaryImg = p.images?.find((img) => img.is_primary) || p.images?.[0];
    return {
      id: p.id,
      name: p.name,
      brand: p.brand?.name || "Tech",
      category: p.category?.name || "General",
      base_price: p.base_price,
      thumbnail: primaryImg ? primaryImg.url : null,
      specifications: p.specifications || {},
    };
  });

  // Meilisearch / search handling
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchHits(null);
      setLatencyMs(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await searchProducts(trimmed, 24);
        setSearchHits(res.hits);
        setLatencyMs(res.processingTimeMs);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const displayedItems = searchHits !== null ? searchHits : defaultItems;

  return (
    <div id="catalog">
      {/* Search Bar */}
      <div className="mb-6 animate-fade-in-up">
        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: "var(--text-tertiary)" }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across 700+ laptops, Apple devices, GPUs, monitors, phones..."
            className="w-full rounded-2xl border py-4 pl-12 pr-20 text-sm shadow-sm outline-none transition-all duration-200 focus:shadow-md"
            style={{
              borderColor: "var(--border-default)",
              background: "var(--surface-primary)",
              color: "var(--text-primary)",
            }}
            onFocus={(e) => (e.target.style.borderColor = "var(--brand-500)")}
            onBlur={(e) => (e.target.style.borderColor = "var(--border-default)")}
          />
          <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
            {isSearching && <SpinnerIcon className="h-4 w-4" style={{ color: "var(--brand-500)" }} />}
            {query && (
              <button
                onClick={() => setQuery("")}
                className="rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-black/5"
                style={{ color: "var(--text-secondary)" }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Pills */}
      {searchHits === null && (
        <div className="mb-8 flex flex-wrap gap-2 animate-fade-in-up stagger-1">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  isSelected ? "shadow-md scale-105" : "hover:border-slate-400"
                }`}
                style={{
                  borderColor: isSelected ? "var(--brand-600)" : "var(--border-default)",
                  background: isSelected ? "var(--brand-600)" : "var(--surface-primary)",
                  color: isSelected ? "#ffffff" : "var(--text-secondary)",
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Results Info */}
      <div className="mb-6 flex items-center justify-between animate-fade-in">
        <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
          {isLoadingProducts
            ? "Loading products..."
            : isSearching
            ? "Searching catalog..."
            : searchHits !== null
            ? `${searchHits.length} result${searchHits.length !== 1 ? "s" : ""} for "${query}"`
            : `Showing ${displayedItems.length} of ${totalCount || displayedItems.length} ${activeCategory === "All Products" ? "products" : activeCategory}`}
        </p>
        {latencyMs !== null && (
          <span
            className="flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold"
            style={{ background: "#dcfce7", color: "#166534" }}
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: "#22c55e" }} />
            {latencyMs}ms
          </span>
        )}
      </div>

      {/* Product Grid / Skeletons */}
      {isLoadingProducts ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="rounded-2xl border p-4 space-y-3"
              style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}
            >
              <div className="skeleton aspect-[4/3] w-full rounded-xl" />
              <div className="skeleton h-4 w-1/3 rounded" />
              <div className="skeleton h-5 w-4/5 rounded" />
              <div className="skeleton h-6 w-1/2 rounded" />
            </div>
          ))}
        </div>
      ) : displayedItems.length === 0 ? (
        <div
          className="rounded-2xl border-2 border-dashed p-16 text-center animate-fade-in"
          style={{ borderColor: "var(--border-default)" }}
        >
          <svg className="mx-auto h-12 w-12" style={{ color: "var(--text-tertiary)" }} fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <h3 className="mt-4 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            No products found
          </h3>
          <p className="mt-1 text-sm" style={{ color: "var(--text-tertiary)" }}>
            Try browsing a different category or search term.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayedItems.map((item, i) => (
              <ProductCard key={item.id} item={item} index={i % 24} />
            ))}
          </div>

          {/* Load More Button (only shown in browse mode when more items exist) */}
          {searchHits === null && displayedItems.length < totalCount && (
            <div className="mt-12 text-center">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg active:scale-95 disabled:opacity-60"
                style={{ background: "var(--brand-600)" }}
              >
                {loadingMore ? (
                  <>
                    <SpinnerIcon className="h-4 w-4" style={{ color: "#ffffff" }} />
                    Loading more...
                  </>
                ) : (
                  `Load More (${totalCount - displayedItems.length} remaining)`
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
