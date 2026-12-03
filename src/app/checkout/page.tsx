import { MarqueeTicker } from "@/components/layout/MarqueeTicker";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getActiveShippingRates } from "@/services/catalog.service";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const shippingRates = await getActiveShippingRates();

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <MarqueeTicker />
      <Navbar />
      <main className="flex-1">
        <CheckoutClient shippingRates={shippingRates} />
      </main>
      <Footer />
    </div>
  );
}
