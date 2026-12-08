import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cPanel/VPS kurulumu için kendi kendine yeten sunucu çıktısı
  // (.next/standalone). `npm run start` çalışmaya devam eder.
  output: "standalone",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
