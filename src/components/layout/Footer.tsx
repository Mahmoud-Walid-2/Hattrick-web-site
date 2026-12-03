import Link from "next/link";
import { ShieldCheck, Truck, RefreshCw } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto bg-surface-low border-t border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-8 border-b border-outline-variant">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-surface-container border border-outline-variant flex items-center justify-center text-lime-text shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-headline font-bold text-sm text-on-surface">شحن لجميع المحافظات</h4>
              <p className="text-xs text-on-surface-muted mt-1">توصيل سريع لباب البيت مع الدفع عند الاستلام.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-surface-container border border-outline-variant flex items-center justify-center text-lime-text shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-headline font-bold text-sm text-on-surface">خامات أصلية مضمونة</h4>
              <p className="text-xs text-on-surface-muted mt-1">أقطان ثقيلة وقصّات عصرية مصممة للراحة والشياكة.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-surface-container border border-outline-variant flex items-center justify-center text-lime-text shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-headline font-bold text-sm text-on-surface">استبدال مرن خلال 14 يوم</h4>
              <p className="text-xs text-on-surface-muted mt-1">تبديل سهل للمقاس أو اللون بدون تعقيد.</p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-on-surface-muted">
          <div className="flex items-center gap-2">
            <span className="font-display font-extrabold text-sm text-on-surface">HATTRICK</span>
            <span>— ملابس كاجوال وستريت وير</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/#collections" className="hover:text-lime-text transition-colors">
              الكوليكشن
            </Link>
            <Link href="/track" className="hover:text-lime-text transition-colors">
              تتبع طلبك
            </Link>
            <Link href="/checkout" className="hover:text-lime-text transition-colors">
              إتمام الطلب
            </Link>
          </div>
          <p>© {new Date().getFullYear()} HATTRICK. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}
