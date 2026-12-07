import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // ← Auto-generates static 'out' folder (replaces deprecated 'next export')
  trailingSlash: true, // Makes / redirect to /index.html
  images: { unoptimized: true }, // Required for static (disables next/image opt)
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
