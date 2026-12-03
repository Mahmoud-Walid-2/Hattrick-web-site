import { MarqueeTicker } from "@/components/layout/MarqueeTicker";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/store/HeroSection";
import { CollectionTabs } from "@/components/store/CollectionTabs";
import { ProductCard } from "@/components/store/ProductCard";
import { FlashBanner } from "@/components/store/FlashBanner";
import {
  getActiveFlashOffer,
  getActiveProducts,
  getFeaturedPromo,
  getStorefrontConfig,
} from "@/services/catalog.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, flashOffer, featuredPromo, config] = await Promise.all([
    getActiveProducts(),
    getActiveFlashOffer(),
    getFeaturedPromo(),
    getStorefrontConfig(),
  ]);

  const pantsProducts = products.filter((p) => p.category === "pants");
  const gridColClass = config.grid_columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <MarqueeTicker enabled={config.marquee_enabled} items={config.marquee_items} />
      <Navbar />

      <main className="flex-1">
        {config.sections
          .filter((sec) => sec.enabled)
          .map((sec) => {
            if (sec.id === "hero") {
              return <HeroSection key="hero" offer={flashOffer} config={config} />;
            }
            if (sec.id === "collections") {
              return (
                <CollectionTabs
                  key="collections"
                  products={products}
                  gridColumns={config.grid_columns}
                />
              );
            }
            if (sec.id === "pants" && pantsProducts.length > 0) {
              return (
                <section
                  key="pants"
                  id="pants"
                  className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-outline-variant"
                >
                  <div className="mb-8">
                    <h2 className="font-headline font-bold text-2xl sm:text-3xl text-on-surface">
                      البناطيل والكارجو
                    </h2>
                    <p className="text-sm text-on-surface-muted mt-1">
                      قصّات مريحة وأقمشة عملية للاستخدام والخروج اليومي
                    </p>
                  </div>
                  <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridColClass} gap-5`}>
                    {pantsProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </section>
              );
            }
            if (sec.id === "flash_banner") {
              return <FlashBanner key="flash_banner" promo={featuredPromo} />;
            }
            return null;
          })}
      </main>

      <Footer />
    </div>
  );
}
