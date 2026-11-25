import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BuyIt — Nepal's Premium Electronics Store",
  description: "Shop genuine laptops, smartphones, GPUs, and accessories at competitive Nepali prices. Free nationwide delivery.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" style={{ fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" }}>
      <body className="min-h-full flex flex-col" style={{ background: "var(--surface-secondary)", color: "var(--text-primary)" }}>
        {children}
      </body>
    </html>
  );
}
