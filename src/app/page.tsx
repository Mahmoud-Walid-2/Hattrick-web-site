import { MarqueeTicker } from "@/components/layout/MarqueeTicker";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/store/HeroSection";
import { CollectionTabs } from "@/components/store/CollectionTabs";
import { ProductCard } from "@/components/store/ProductCard";
import { FlashBanner } from "@/components/store/FlashBanner";
import { getActiveFlashOffer, getActiveProducts, getFeaturedPromo } from "@/services/catalog.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, flashOffer, featuredPromo] = await Promise.all([
    getActiveProducts(),
    getActiveFlashOffer(),
    getFeaturedPromo(),
  ]);

  const pantsProducts = products.filter((p) => p.category === "pants");

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <MarqueeTicker />
      <Navbar />

      <main className="flex-1">
        <HeroSection offer={flashOffer} />

        <CollectionTabs products={products} />

        {pantsProducts.length > 0 && (
          <section id="pants" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-outline-variant">
            <div className="mb-8">
              <h2 className="font-headline font-bold text-2xl sm:text-3xl text-on-surface">
                البناطيل والكارجو
              </h2>
              <p className="text-sm text-on-surface-muted mt-1">
                قصّات مريحة وأقمشة عملية للاستخدام والخروج اليومي
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {pantsProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        <FlashBanner promo={featuredPromo} />
      </main>

      <Footer />
    </div>
  );
}
