import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const poppins = Poppins({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false, // Preload uyarılarını önlemek için false yapıyoruz
  adjustFontFallback: true,
  fallback: ["system-ui", "arial"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false, // Preload uyarılarını önlemek için false yapıyoruz
  adjustFontFallback: true,
  fallback: ["system-ui", "arial"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://wordscopeai.com'),
  title: "WordScope - İngilizce Okuma Yardımcısı",
  description: "İngilizce kitaplarınız için akıllı okuma yardımcısı. Kelime arayın, çevirileri görün ve örnek cümleler bulun.",
  keywords: ["İngilizce öğrenme", "kitap okuma", "kelime çevirisi", "İngilizce kelime", "PDF okuma", "akıllı okuma"],
  authors: [{ name: "WordScope" }],
  creator: "WordScope",
  publisher: "WordScope",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: "https://wordscopeai.com",
    siteName: "WordScope",
    title: "WordScope - İngilizce Okuma Yardımcısı",
    description: "İngilizce kitaplarınız için akıllı okuma yardımcısı. Kelime arayın, çevirileri görün ve örnek cümleler bulun.",
    images: [
      {
        url: "/android-chrome-512x512.png",
        width: 512,
        height: 512,
        alt: "WordScope Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WordScope - İngilizce Okuma Yardımcısı",
    description: "İngilizce kitaplarınız için akıllı okuma yardımcısı. Kelime arayın, çevirileri görün ve örnek cümleler bulun.",
    images: ["/android-chrome-512x512.png"],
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
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' }
    ],
    shortcut: '/favicon-32x32.png',
    apple: '/apple-touch-icon.png',
    other: [
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '192x192',
        url: '/android-chrome-192x192.png',
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '512x512',
        url: '/android-chrome-512x512.png',
      },
    ],
  },
  alternates: {
    canonical: "https://wordscopeai.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${inter.variable} antialiased text-base`}
        suppressHydrationWarning={true}
        style={{
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
