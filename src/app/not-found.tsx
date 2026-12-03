import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-5 p-8 rounded-2xl bg-surface-container border border-outline-variant">
        <div className="w-14 h-14 rounded-2xl bg-surface-high border border-outline-variant flex items-center justify-center mx-auto text-lime-text">
          <Compass className="w-7 h-7" />
        </div>
        <h1 className="font-display font-extrabold text-3xl text-on-surface">404</h1>
        <p className="font-headline font-bold text-lg text-on-surface">الصفحة غير موجودة</p>
        <p className="text-sm text-on-surface-muted">
          الرابط الذي تحاول الوصول إليه غير متاح أو تم نقله.
        </p>
        <Link href="/" className="inline-block pt-2">
          <Button>
            <ArrowRight className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
