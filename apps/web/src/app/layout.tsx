import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthRoleProvider } from "@/context/AuthRoleContext";

export const metadata: Metadata = {
  title: "BuyIt — Nepal's Premium Electronics Store",
  description: "Shop genuine laptops, smartphones, GPUs, and accessories at competitive Nepali prices. Free nationwide delivery.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('buyit_theme') || 'system';
                  var isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className="min-h-full flex flex-col transition-colors duration-200"
        style={{ background: "var(--surface-secondary)", color: "var(--text-primary)" }}
      >
        <ThemeProvider>
          <AuthRoleProvider>{children}</AuthRoleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
