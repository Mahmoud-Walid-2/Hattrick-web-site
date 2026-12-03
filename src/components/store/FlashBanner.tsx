import Link from "next/link";
import { ArrowLeft, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface FeaturedPromo {
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
}

export function FlashBanner({ promo }: { promo: FeaturedPromo | null }) {
  if (!promo) return null;

  const discountLabel =
    promo.discount_type === "percentage"
      ? `${promo.discount_value}%`
      : `${promo.discount_value} ج.م`;

  return (
    <section id="flash-offer" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="rounded-2xl bg-surface-container border border-brand-lime/40 p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-headline font-bold text-lime-text">
            <Zap className="w-4 h-4" />
            <span>كود خصم إضافي</span>
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-on-surface">
            احصل على خصم {discountLabel} بكود{" "}
            <span className="font-mono text-lime-text">{promo.code}</span>
          </h2>
          {promo.min_order_amount > 0 && (
            <p className="text-sm text-on-surface-muted">
              يسري العرض على الطلبات فوق {promo.min_order_amount} ج.م — أضف قطعك الآن وادفع عند الاستلام.
            </p>
          )}
        </div>

        <Link href="/checkout">
          <Button size="lg">
            <span>انتقل لإتمام الطلب</span>
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
