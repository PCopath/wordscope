import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import "../globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { LearningContextProvider } from "@/context/LearningContext";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, type Locale } from '@/i18n';

const poppins = Poppins({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL('https://wordscopeai.com'),
  title: "WordScopeAI - İngilizce Okuma Yardımcısı",
  description: "İngilizce kitaplarınız için akıllı okuma yardımcısı. Kelime arayın, çevirileri görün ve örnek cümleler bulun.",
  keywords: ["İngilizce öğrenme", "kitap okuma", "kelime çevirisi", "İngilizce kelime", "PDF okuma", "akıllı okuma"],
  authors: [{ name: "WordScopeAI" }],
  creator: "WordScopeAI",
  publisher: "WordScopeAI",
  openGraph: {
    type: "website",
    // locale: "tr_TR", // Removed to be handled dynamically if needed, or just default
    url: "https://wordscopeai.com",
    siteName: "WordScopeAI",
    title: "WordScopeAI - İngilizce Okuma Yardımcısı",
    description: "İngilizce kitaplarınız için akıllı okuma yardımcısı. Kelime arayın, çevirileri görün ve örnek cümleler bulun.",
    images: [
      {
        url: "/Cat_logo.png",
        width: 512,
        height: 512,
        alt: "WordScopeAI Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WordScopeAI - İngilizce Okuma Yardımcısı",
    description: "İngilizce kitaplarınız için akıllı okuma yardımcısı. Kelime arayın, çevirileri görün ve örnek cümleler bulun.",
    images: ["/Cat_logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: '/Cat_logo.png', sizes: '512x512', type: 'image/png' },
      { url: '/Cat_logo.png', sizes: '256x256', type: 'image/png' },
      { url: '/Cat_logo.png', sizes: '192x192', type: 'image/png' },
      { url: '/Cat_logo.png', sizes: '128x128', type: 'image/png' },
      { url: '/Cat_logo.png', sizes: '96x96', type: 'image/png' },
      { url: '/Cat_logo.png', sizes: '64x64', type: 'image/png' },
      { url: '/Cat_logo.png', sizes: '48x48', type: 'image/png' },
      { url: '/Cat_logo.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: [
      { url: '/Cat_logo.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/Cat_logo.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  alternates: {
    canonical: "https://wordscopeai.com",
  },
};

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}> | {locale: string};
}) {
  // Handle both Next.js 14 and 15 params format
  const resolvedParams = params instanceof Promise ? await params : params;
  const locale = resolvedParams.locale;
  
  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale as Locale)) notFound();

  // Set the locale for next-intl
  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${inter.variable} antialiased text-base`}
        suppressHydrationWarning={true}
        style={{
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <AuthProvider>
              <LearningContextProvider>
                {children}
              </LearningContextProvider>
            </AuthProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
