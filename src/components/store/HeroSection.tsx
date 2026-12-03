import Link from "next/link";
import { ArrowLeft, Flame, ShieldCheck } from "lucide-react";
import { FlashOffer, StorefrontConfig } from "@/types/store";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CountdownTimer } from "./CountdownTimer";

export function HeroSection({
  offer,
  config,
}: {
  offer: FlashOffer | null;
  config: StorefrontConfig;
}) {
  return (
    <section className="relative overflow-hidden border-b border-outline-variant bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          {(offer?.badge_text || config.hero_badge) && (
            <div className="animate-hero-1">
              <Badge variant="lime">
                <Flame className="w-3.5 h-3.5" />
                <span>{offer?.badge_text ?? config.hero_badge}</span>
              </Badge>
            </div>
          )}

          <h1 className="animate-hero-2 font-display font-extrabold text-3xl sm:text-5xl leading-tight text-on-surface">
            {config.hero_title_1}
            {config.hero_title_2 && (
              <span className="block text-lime-text mt-1">{config.hero_title_2}</span>
            )}
          </h1>

          {(offer?.subtitle || config.hero_subtitle) && (
            <p className="animate-hero-3 text-base sm:text-lg text-on-surface-muted max-w-xl leading-relaxed">
              {offer?.subtitle || config.hero_subtitle}
            </p>
          )}

          {offer?.ends_at && (
            <div className="animate-hero-3">
              <CountdownTimer endsAt={offer.ends_at} />
            </div>
          )}

          <div className="animate-hero-3 flex flex-wrap items-center gap-3 pt-2">
            <Link href={offer?.cta_href ?? "#collections"}>
              <Button size="lg">
                <span>{offer?.cta_text ?? config.hero_cta_text}</span>
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/#pants">
              <Button variant="ghost" size="lg">
                تصفح البناطيل والكارجو
              </Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative rounded-2xl bg-surface-container border border-outline-variant p-4 shadow-2xl">
            <div className="relative aspect-[4/4.2] rounded-xl overflow-hidden bg-surface-high">
              <img
                src={config.hero_image || "/images/hero-drop.jpg"}
                alt="HATTRICK"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-headline font-bold text-sm text-brand-lime">HATTRICK</p>
                    <p className="text-xs text-white/80 mt-0.5">شحن لجميع المحافظات • الدفع عند الاستلام</p>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-brand-lime text-on-brand-lime flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
