"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useToast } from "@/context/ToastContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto animate-panel-in flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-surface-high border border-outline-variant shadow-xl text-on-surface"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium">
            {toast.type === "success" && <CheckCircle2 className="w-4 h-4 text-brand-lime shrink-0" />}
            {toast.type === "error" && <AlertCircle className="w-4 h-4 text-error shrink-0" />}
            {toast.type === "info" && <Info className="w-4 h-4 text-lime-text shrink-0" />}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="إغلاق التنبيه"
            className="text-on-surface-muted hover:text-on-surface cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
