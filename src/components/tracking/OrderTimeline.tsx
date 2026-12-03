import { Check, Package, Truck, XCircle, ClipboardCheck } from "lucide-react";
import { ORDER_STATUS_MAP, ORDER_STATUS_STEPS } from "@/lib/constants/order-status";
import { OrderStatus } from "@/types/order";

const ICONS = {
  pending: ClipboardCheck,
  preparing: Package,
  shipped: Truck,
  delivered: Check,
};

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="p-5 rounded-2xl bg-error-container text-on-error-container flex items-center gap-3">
        <XCircle className="w-6 h-6 shrink-0" />
        <div>
          <p className="font-headline font-bold text-base">تم إلغاء الطلب</p>
          <p className="text-xs opacity-90 mt-0.5">{ORDER_STATUS_MAP.cancelled.description}</p>
        </div>
      </div>
    );
  }

  const currentStep = ORDER_STATUS_MAP[status].stepIndex;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
      {ORDER_STATUS_STEPS.map((step) => {
        const Icon = ICONS[step.key as keyof typeof ICONS];
        const reached = step.stepIndex <= currentStep;
        const isCurrent = step.stepIndex === currentStep;

        return (
          <div
            key={step.key}
            className={`p-4 rounded-2xl border transition-all ${
              isCurrent
                ? "bg-surface-high border-brand-lime"
                : reached
                ? "bg-surface-container border-brand-lime/40"
                : "bg-surface-low border-outline-variant opacity-60"
            }`}
          >
            <div className="flex items-center gap-2.5 mb-2">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  reached
                    ? "bg-brand-lime text-on-brand-lime"
                    : "bg-surface-container text-on-surface-muted"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="font-headline font-bold text-sm text-on-surface">{step.label}</span>
            </div>
            <p className="text-xs text-on-surface-muted leading-relaxed">{step.description}</p>
          </div>
        );
      })}
    </div>
  );
}
