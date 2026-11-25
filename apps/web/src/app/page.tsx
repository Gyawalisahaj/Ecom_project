import { getProducts } from "@/lib/api";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { HeroSection } from "@/components/HeroSection";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Product } from "@/types/catalog";

export default async function HomePage() {
  let products: Product[] = [];

  try {
    const catalogData = await getProducts(1);
    products = catalogData.results || [];
  } catch {
    // Fall back to client-side fetch in CatalogBrowser
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <HeroSection />

        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <CatalogBrowser initialProducts={products} />
        </section>
      </main>

      <Footer />
    </div>
  );
}
