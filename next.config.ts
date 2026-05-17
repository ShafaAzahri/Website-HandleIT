import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Enables forbidden() and unauthorized() navigation functions (Next.js 15.1+)
    authInterrupts: true,
  },
  images: {
    // Allow images served from Supabase Storage
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pptpqbydlzqxpdcvfrml.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
    // Serve modern formats: AVIF preferred, WebP as fallback (Requirement 10.2)
    formats: ["image/avif", "image/webp"],
    // Allowed quality values (required in Next.js 16)
    qualities: [75, 90],
  },
};

export default nextConfig;
