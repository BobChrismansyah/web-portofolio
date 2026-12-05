import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // The dev badge overlaps content when testing phone widths.
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;