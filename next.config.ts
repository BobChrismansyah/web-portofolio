import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // The dev badge overlaps content when testing phone widths.
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  // Lets a phone on the same Wi-Fi open `npm run dev -- -H 0.0.0.0` (http://192.168.x.x:3000). Without this, Next.js 16 blocks the dev
  // scripts for every host except localhost, so the page never becomes interactive on the phone (menu, theme and language buttons are dead).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
