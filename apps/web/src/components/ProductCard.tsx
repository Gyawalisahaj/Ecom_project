import Link from "next/link";

export interface CardItem {
  id: string | number;
  name: string;
  brand: string;
  category: string;
  base_price: string | number;
  thumbnail: string | null;
  specifications: Record<string, string>;
}

function formatPrice(price: string | number): string {
  return `NPR ${Number(price).toLocaleString("en-NP")}`;
}

export function ProductCard({ item, index = 0 }: { item: CardItem; index?: number }) {
  const isNumericId = /^\d+$/.test(String(item.id));
  const href = isNumericId
    ? `/products/${item.id}`
    : `/products/${encodeURIComponent(String(item.id))}?name=${encodeURIComponent(item.name)}`;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-fade-in-up"
      style={{
        borderColor: "var(--border-default)",
        background: "var(--surface-primary)",
        animationDelay: `${(index % 12) * 40}ms`,
      }}
    >
      {/* Product Picture */}
      <div
        className="relative aspect-square w-full overflow-hidden"
        style={{ background: "var(--surface-tertiary)" }}
      >
        {item.thumbnail ? (
          <img
            src={item.thumbnail}
            alt={item.name}
            className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2">
            <svg
              className="h-10 w-10"
              style={{ color: "var(--text-tertiary)" }}
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5a1.5 1.5 0 0 0 1.5-1.5V5.25a1.5 1.5 0 0 0-1.5-1.5H3.75a1.5 1.5 0 0 0-1.5 1.5v14.25a1.5 1.5 0 0 0 1.5 1.5Z"
              />
            </svg>
            <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>
              No image
            </span>
          </div>
        )}
      </div>

      {/* Product Title and Price ONLY */}
      <div className="flex flex-1 flex-col justify-between p-4">
        {/* Title */}
        <h3
          className="line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover:text-indigo-600"
          style={{ color: "var(--text-primary)" }}
          title={item.name}
        >
          {item.name}
        </h3>

        {/* Price */}
        <div className="mt-3 pt-2">
          <p className="text-base font-extrabold" style={{ color: "var(--text-primary)" }}>
            {formatPrice(item.base_price)}
          </p>
        </div>
      </div>
    </Link>
  );
}
