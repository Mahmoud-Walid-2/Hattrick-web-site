"use client";

import { useState } from "react";
import { KeyRound, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function PinGate({ onUnlocked }: { onUnlocked: () => void }) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "الرقم السري غير صحيح");
        setLoading(false);
        return;
      }
      onUnlocked();
    } catch {
      setError("حدث خطأ في الاتصال");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm p-7 rounded-2xl bg-surface-container border border-outline-variant shadow-2xl space-y-5"
      >
        <div className="w-12 h-12 rounded-xl bg-brand-lime text-on-brand-lime flex items-center justify-center mx-auto">
          <KeyRound className="w-6 h-6" />
        </div>

        <div className="text-center space-y-1">
          <h1 className="font-headline font-bold text-xl text-on-surface">بوابة الإدارة الخاصة</h1>
          <p className="text-xs text-on-surface-muted">أدخل الرقم السري للمتابعة</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <input
          type="password"
          inputMode="numeric"
          dir="ltr"
          required
          autoFocus
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="••••••"
          className="w-full h-12 px-4 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime outline-none text-center font-mono text-xl tracking-[0.4em] text-on-surface"
        />

        <Button type="submit" fullWidth size="lg" loading={loading}>
          دخول
        </Button>
      </form>
    </div>
  );
}
