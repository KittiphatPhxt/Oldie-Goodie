/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "../globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CookieBanner from "@/components/layout/CookieBanner";
import PromoPopupModal from "@/components/shop/PromoPopupModal";
import MainLayoutWrapper from "@/components/layout/MainLayoutWrapper";
import { Toaster } from 'sonner';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { SessionProvider } from 'next-auth/react';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';

const font = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Oldie Goodie | อาณาจักรเสื้อผ้ามือสองพรีเมียม วินเทจ & สตรีทแวร์คัดเกรด",
    template: "%s | Oldie Goodie",
  },
  description: "แหล่งรวมเสื้อผ้ามือสองแบรนด์เนม วินเทจ และสตรีทแวร์คัดสภาพเกรด A+ การันตีคุณภาพแท้ 100% สั่งซื้อง่าย สะดวก รวดเร็ว พร้อมโปรโมชั่นพิเศษและจัดส่งฟรีทั่วไทย!",
  keywords: ["เสื้อผ้ามือสอง", "เสื้อวินเทจ", "สตรีทแวร์", "Oldie Goodie", "เสื้อยืดมือสอง", "เสื้อกันหนาวมือสอง", "vintage clothing", "second-hand clothing", "streetwear"],
  authors: [{ name: "Oldie Goodie Team" }],
  openGraph: {
    type: "website",
    locale: "th_TH",
    alternateLocale: "en_US",
    url: "/",
    title: "Oldie Goodie | อาณาจักรเสื้อผ้ามือสองพรีเมียม วินเทจ & สตรีทแวร์คัดเกรด",
    description: "แหล่งรวมเสื้อผ้ามือสองแบรนด์เนม วินเทจ และสตรีทแวร์คัดสภาพเกรด A+ การันตีคุณภาพแท้ 100% พร้อมโปรโมชั่นพิเศษจัดส่งฟรีทั่วไทย!",
    siteName: "Oldie Goodie",
    images: [
      {
        url: "/images/icons/Oldie_Logo.png",
        width: 1200,
        height: 630,
        alt: "Oldie Goodie | Premium Second-hand Clothing",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Oldie Goodie | อาณาจักรเสื้อผ้ามือสองพรีเมียม วินเทจ & สตรีทแวร์",
    description: "เสื้อผ้ามือสองคัดเกรด A+ แบรนด์เนม วินเทจ สตรีทแวร์ การันตีคุณภาพ 100% ส่งไวทั่วไทย",
    images: ["/images/icons/Oldie_Logo.png"],
  },
  icons: {
    icon: [
      { url: "/images/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/images/icons/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/images/icons/apple-touch-icon.png",
  },
};

export default async function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const resolvedParams = await params;
  const locale = resolvedParams.locale;

  if (!routing.locales.includes(locale as any)) {
    notFound();
  }
 
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${font.variable} font-sans`}>
      <body className="antialiased bg-slate-50 text-slate-900 min-h-screen flex flex-col">
        <NextIntlClientProvider messages={messages}>
          <SessionProvider>
            <MainLayoutWrapper navbar={<Navbar />} footer={<Footer />}>
              {children}
            </MainLayoutWrapper>
            <CookieBanner />
            <PromoPopupModal />
            <Toaster position="top-center" richColors />
          </SessionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
