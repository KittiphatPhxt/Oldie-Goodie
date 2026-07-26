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
  title: "Oldie Goodie | Premium Second-hand Clothing",
  description: "Find the best vintage and streetwear clothing at Oldie Goodie.",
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
