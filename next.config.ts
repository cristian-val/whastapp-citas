import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['whatsapp-web.js', 'puppeteer', 'fluent-ffmpeg'],
  },
};

export default nextConfig;
