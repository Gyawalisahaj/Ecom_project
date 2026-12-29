import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t" style={{ borderColor: "var(--border-default)", background: "var(--surface-primary)" }}>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg text-white font-bold text-xs">
                B
              </div>
              <span className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
                buy<span className="gradient-text">it</span>
                <span className="text-xs font-medium ml-0.5" style={{ color: "var(--text-tertiary)" }}>.np</span>
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Nepal&apos;s premium electronics marketplace. Genuine products, competitive prices, nationwide delivery.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-tertiary)" }}>
              Shop
            </h3>
            <ul className="mt-3 space-y-2">
              {["Laptops", "Smartphones", "Desktops", "Accessories"].map((item) => (
                <li key={item}>
                  <Link href="/" className="text-sm transition-colors hover:underline" style={{ color: "var(--text-secondary)" }}>
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-tertiary)" }}>
              Account
            </h3>
            <ul className="mt-3 space-y-2">
              {[
                { label: "Sign In", href: "/login" },
                { label: "My Orders", href: "/orders" },
                { label: "Cart", href: "/cart" },
                { label: "Sell on BuyIt", href: "/seller/products/new" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm transition-colors hover:underline" style={{ color: "var(--text-secondary)" }}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-tertiary)" }}>
              Support
            </h3>
            <ul className="mt-3 space-y-2">
              {["Help Center", "Warranty", "Returns", "Contact Us"].map((item) => (
                <li key={item}>
                  <span className="text-sm cursor-default" style={{ color: "var(--text-secondary)" }}>
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="mt-10 flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row"
          style={{ borderColor: "var(--border-default)" }}
        >
          <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>
            © {new Date().getFullYear()} BuyIt Nepal. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-xs" style={{ color: "var(--text-tertiary)" }}>
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: "var(--accent-success)" }} />
              All Systems Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
