import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.scss";

const iranSans = localFont({
  src: [
    { path: "./fonts/iranSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/iranSans-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-iransans",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "همسفر | تورهای داخلی با تورلیدرهای مستقل", template: "%s | همسفر" },
  description: "تورهای داخلی ایران را پیدا کنید، خدمات دلخواه را انتخاب کنید و مستقیم از تورلیدر رزرو کنید.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className={iranSans.variable}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
