import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cairo, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "تحدي الـ 78 كجم | خطة الكيتو الاقتصادي والتأهيل العسكري لاختبار الجيش",
  description:
    "التطبيق المتكامل للكيتو الاقتصادي من حلة البيت، الصيام المتقطع، متابعة الوزن اليومية، المشتريات الأسبوعية، وتمارين اجتياز اختبار اللياقة البدنية في الجيش.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${jetbrainsMono.variable}`}
    >
      <body
        style={{ fontFamily: "var(--font-cairo), sans-serif" }}
        className="min-h-screen bg-slate-950 text-slate-50 antialiased selection:bg-emerald-500 selection:text-slate-950"
      >
        {children}
      </body>
    </html>
  );
}
