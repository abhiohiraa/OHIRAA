import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/collections", destination: "/rings", permanent: true },
      { source: "/collections/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
