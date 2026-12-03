import { Sparkles, Truck, Zap } from "lucide-react";

const ITEMS = [
  { icon: Zap, text: "دروب هاتريك سترايك الجديد متاح الآن" },
  { icon: Truck, text: "الدفع عند الاستلام لجميع محافظات مصر" },
  { icon: Sparkles, text: "استخدم كود HATTRICK10 لخصم 10% على طلبك" },
];

export function MarqueeTicker() {
  const repeated = [...ITEMS, ...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div className="bg-brand-lime text-on-brand-lime overflow-hidden py-2 border-b border-outline-variant">
      <div className="animate-marquee gap-8 whitespace-nowrap">
        {repeated.map((item, idx) => {
          const Icon = item.icon;
          return (
            <span
              key={idx}
              className="inline-flex items-center gap-2 font-headline text-xs sm:text-sm font-bold"
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.text}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
