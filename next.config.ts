import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "img.magnific.com", pathname: "/**" },
      { protocol: "https", hostname: "images.pexels.com", pathname: "/photos/**" },
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "i.ibb.co", pathname: "/**" },
      { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/**" },
      { protocol: "https", hostname: "lh4.googleusercontent.com", pathname: "/**" },
      { protocol: "https", hostname: "dynamic.indigoimages.ca", pathname: "/**" },
      // ✅ Google Images থাম্বনেইল (encrypted-tbn0/1/2/3... সবগুলোর জন্য)
      { protocol: "https", hostname: "*.gstatic.com", pathname: "/**" },
    ],
  },

  transpilePackages: ["swiper", "ssr-window", "dom7"],
};

export default nextConfig;