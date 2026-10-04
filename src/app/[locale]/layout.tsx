/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from "next";
import { Noto_Sans_Thai } from "next/font/google";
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

const font = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "https://oldie-goodie.vercel.app"),
  title: {
    default: "Oldie Goodie — เสื้อผ้ามือสองคัดเกรด สภาพสวยงาม พร้อมสิทธิพิเศษสำหรับสมาชิกใหม่",
    template: "%s | Oldie Goodie",
  },
  description: "Oldie Goodie ร้านเสื้อผ้ามือสองคัดเกรด สภาพสวยงาม การันตีคุณภาพทุกตัว! สมัครสมาชิกใหม่วันนี้รับโค้ดส่วนลดพิเศษทันที พร้อมโปรโมชั่นซื้อครบ 3 ชิ้นจัดส่งฟรีทั่วประเทศ ช้อปไอเทมวินเทจหายากได้เลย!",
  keywords: ["เสื้อผ้ามือสอง", "เสื้อมือสองสภาพดี", "เสื้อยืดมือสอง", "สมัครสมาชิกรับส่วนลด", "ส่งฟรี", "Oldie Goodie"],
  authors: [{ name: "ร้าน Oldie Goodie" }],
  openGraph: {
    type: "website",
    locale: "th_TH",
    url: "/",
    title: "Oldie Goodie — เสื้อผ้ามือสองคัดเกรด สภาพสวยงาม พร้อมสิทธิพิเศษสำหรับสมาชิกใหม่",
    description: "Oldie Goodie ร้านเสื้อผ้ามือสองคัดเกรด สภาพสวยงาม การันตีคุณภาพทุกตัว! สมัครสมาชิกใหม่วันนี้รับโค้ดส่วนลดพิเศษทันที พร้อมโปรโมชั่นซื้อครบ 3 ชิ้นจัดส่งฟรีทั่วประเทศ ช้อปไอเทมวินเทจหายากได้เลย!",
    siteName: "Oldie Goodie",
    images: [
      {
        url: "/images/social/Oldie-poster.png",
        width: 1200,
        height: 630,
        alt: "Oldie Goodie — เสื้อผ้ามือสองคัดเกรด สภาพสวยงาม พร้อมสิทธิพิเศษสำหรับสมาชิกใหม่",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Oldie Goodie — เสื้อผ้ามือสองคัดเกรด สภาพสวยงาม พร้อมสิทธิพิเศษสำหรับสมาชิกใหม่",
    description: "Oldie Goodie ร้านเสื้อผ้ามือสองคัดเกรด สภาพสวยงาม การันตีคุณภาพทุกตัว! สมัครสมาชิกใหม่วันนี้รับโค้ดส่วนลดพิเศษทันที พร้อมโปรโมชั่นซื้อครบ 3 ชิ้นจัดส่งฟรีทั่วประเทศ ช้อปไอเทมวินเทจหายากได้เลย!",
    images: ["/images/social/Oldie-poster.png"],
  },
  manifest: "/images/icons/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/images/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/images/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/icons/favicon-48x48.png", sizes: "48x48", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/images/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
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
