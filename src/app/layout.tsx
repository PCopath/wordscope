import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { LearningContextProvider } from "@/context/LearningContext";
import ServiceWorkerRegister from "@/app/components/ServiceWorkerRegister";
import { Analytics } from "@vercel/analytics/next";

// Swiss International Style uses Inter (grotesque sans-serif) for all typography
const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"], // Regular, Medium, Bold, Black
  display: "swap",
});

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
  themeColor: '#000000',
}

export const metadata: Metadata = {
  metadataBase: new URL('https://wordscopeai.com'),
  title: "WordScopeAI - Smart Reading Assistant",
  description: "Smart reading assistant for your books. Search words, view translations and find example sentences.",
  keywords: ["language learning", "book reading", "word translation", "vocabulary", "PDF reading", "smart reading"],
  authors: [{ name: "WordScopeAI" }],
  creator: "WordScopeAI",
  publisher: "WordScopeAI",
  openGraph: {
    type: "website",
    // locale: "tr_TR", // Removed to be handled dynamically if needed, or just default
    url: "https://wordscopeai.com",
    siteName: "WordScopeAI",
    title: "WordScopeAI - Smart Reading Assistant",
    description: "Smart reading assistant for your books. Search words, view translations and find example sentences.",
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
    title: "WordScopeAI - Smart Reading Assistant",
    description: "Smart reading assistant for your books. Search words, view translations and find example sentences.",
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
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "WordScope",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} antialiased text-base swiss-noise`}
        style={{
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        <ServiceWorkerRegister />
        <ThemeProvider>
          <AuthProvider>
            <LearningContextProvider>
              {children}
            </LearningContextProvider>
          </AuthProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
