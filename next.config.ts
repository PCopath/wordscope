import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_TRANSLATE_API_KEY: process.env.NEXT_PUBLIC_TRANSLATE_API_KEY,
    NEXT_PUBLIC_OPENAI_API_KEY: process.env.NEXT_PUBLIC_OPENAI_API_KEY,
    NEXT_PUBLIC_HUGGINGFACE_API_KEY: process.env.NEXT_PUBLIC_HUGGINGFACE_API_KEY,
  },
  experimental: {
    optimizePackageImports: ['@next/font'],
  },
  // Font optimizasyonu için
  optimizeFonts: true,
};

export default nextConfig;
