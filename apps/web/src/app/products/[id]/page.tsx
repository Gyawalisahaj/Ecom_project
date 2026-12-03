import { getProductById } from "@/lib/api";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ name?: string }>;
}) {
  const { id } = await params;
  const { name } = await searchParams;
  let product = null;

  try {
    product = await getProductById(id, name);
  } catch {
    // SSR fallback to client-side fetch in ProductDetailClient
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <ProductDetailClient productId={id} productName={name} product={product} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
