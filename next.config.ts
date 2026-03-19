import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lns-property-media.s3.af-south-1.amazonaws.com",
        pathname: "/**",
      },
    ],
    // Bypass Next.js image proxy in dev — avoids timeout when S3 is far away
    // In production (deployed on AWS) this should be false for optimization
    unoptimized: process.env.NODE_ENV === "development",
  },
};

export default nextConfig;