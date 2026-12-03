import { Sparkles } from "lucide-react";

const DEFAULT_ITEMS = [
  "كوليكشن هاتريك الجديد متاح الآن",
  "الدفع عند الاستلام لجميع محافظات مصر",
  "خامات قطنية ثقيلة وقصّات أوفرسايز عصرية",
];

export function MarqueeTicker({
  enabled = true,
  items = DEFAULT_ITEMS,
}: {
  enabled?: boolean;
  items?: string[];
}) {
  if (!enabled || items.length === 0) return null;

  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div className="bg-brand-lime text-on-brand-lime overflow-hidden py-2 border-b border-outline-variant">
      <div className="animate-marquee gap-8 whitespace-nowrap">
        {repeated.map((text, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-2 font-headline text-xs sm:text-sm font-bold"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{text}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
