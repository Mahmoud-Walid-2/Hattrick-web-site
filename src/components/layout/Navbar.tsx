"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/#collections", label: "الكوليكشن" },
  { href: "/#pants", label: "البناطيل" },
  { href: "/#flash-offer", label: "العروض" },
  { href: "/track", label: "تتبع طلبك" },
];

export function Navbar() {
  const { totalCount, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-10 bg-surface/90 backdrop-blur-md border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="القائمة"
            className="md:hidden w-10 h-10 rounded-lg bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/images/logo.jpg"
              alt="HATTRICK"
              className="w-9 h-9 rounded-lg object-cover border border-outline-variant"
            />
            <span className="font-display font-extrabold text-xl tracking-wider text-on-surface">
              HATTRICK
            </span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-headline text-sm font-bold text-on-surface-muted hover:text-lime-text transition-colors duration-150"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <button
            type="button"
            onClick={openDrawer}
            aria-label="سلة التسوق"
            className="relative h-10 px-3.5 rounded-lg bg-surface-container border border-outline-variant hover:border-brand-lime flex items-center gap-2 text-on-surface transition-colors duration-150 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline font-headline text-sm font-bold">السلة</span>
            {totalCount > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-brand-lime text-on-brand-lime font-mono text-xs font-bold flex items-center justify-center tabular-nums">
                {totalCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant bg-surface-low px-4 py-4 flex flex-col gap-3 animate-panel-in">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="font-headline text-sm font-bold py-2 px-3 rounded-lg hover:bg-surface-container text-on-surface"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
