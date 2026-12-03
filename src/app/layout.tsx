import type { Metadata } from "next";
import { Cairo, Tajawal, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { CartProvider } from "@/context/CartContext";
import { ToastProvider } from "@/context/ToastContext";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { CartDrawer } from "@/components/layout/CartDrawer";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["700", "800"],
  variable: "--font-cairo",
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-source-code-pro",
});

export const metadata: Metadata = {
  title: "HATTRICK — متجر الملابس الكاجوال والستريت وير",
  description:
    "هاتريك براند مصري للملابس الكاجوال والستريت وير بخامات قطنية ثقيلة وقصّات عصرية. الدفع عند الاستلام لجميع المحافظات.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${tajawal.variable} ${sourceCodePro.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ToastProvider>
            <CartProvider>
              {children}
              <CartDrawer />
              <ToastContainer />
            </CartProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
