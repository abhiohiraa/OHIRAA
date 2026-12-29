import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/collections", destination: "/rings", permanent: true },
      { source: "/collections/:path*", destination: "/:path*", permanent: true },
      { source: "/journal", destination: "/blog", permanent: true },
      { source: "/journal/:path*", destination: "/blog/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
