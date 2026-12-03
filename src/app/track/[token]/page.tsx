import { notFound } from "next/navigation";
import { MarqueeTicker } from "@/components/layout/MarqueeTicker";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { TrackingClientView } from "@/components/tracking/TrackingClientView";
import { getPublicOrderByToken } from "@/services/order.service";

export const dynamic = "force-dynamic";

export default async function TrackOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { token } = await params;
  const { created } = await searchParams;
  const summary = await getPublicOrderByToken(token);

  if (!summary) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <MarqueeTicker />
      <Navbar />
      <main className="flex-1">
        <TrackingClientView summary={summary} justCreated={created === "1"} />
      </main>
      <Footer />
    </div>
  );
}
