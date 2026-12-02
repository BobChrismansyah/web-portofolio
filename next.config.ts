import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev badge overlaps content when testing phone widths.
  devIndicators: false,
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
