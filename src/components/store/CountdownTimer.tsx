"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calcTimeLeft(endsAt: string): TimeLeft {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

export function CountdownTimer({ endsAt }: { endsAt: string }) {
  const [time, setTime] = useState<TimeLeft>(() => calcTimeLeft(endsAt));

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(calcTimeLeft(endsAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  if (time.expired) return null;

  const units = [
    { label: "يوم", value: time.days },
    { label: "ساعة", value: time.hours },
    { label: "دقيقة", value: time.minutes },
    { label: "ثانية", value: time.seconds },
  ];

  return (
    <div className="inline-flex flex-wrap items-center gap-3 p-3 rounded-xl bg-surface-container border border-outline-variant">
      <div className="flex items-center gap-1.5 text-xs font-headline font-bold text-lime-text">
        <Clock className="w-4 h-4" />
        <span>ينتهي العرض خلال:</span>
      </div>
      <div className="flex items-center gap-2" dir="ltr">
        {units.map((u) => (
          <div
            key={u.label}
            className="min-w-12 px-2 py-1.5 rounded-lg bg-surface-high border border-outline-variant text-center"
          >
            <div className="font-mono text-base font-bold text-on-surface tabular-nums leading-none">
              {String(u.value).padStart(2, "0")}
            </div>
            <div className="text-[10px] text-on-surface-muted mt-1 font-body">{u.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
