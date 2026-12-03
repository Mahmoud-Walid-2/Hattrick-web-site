"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"}
      className="w-10 h-10 rounded-lg bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface hover:border-brand-lime transition-colors duration-150 cursor-pointer"
    >
      {theme === "dark" ? <Sun className="w-4 h-4 text-brand-lime" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}
