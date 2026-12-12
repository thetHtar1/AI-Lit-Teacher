import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  // The MinIO SDK uses Node streams and should be required at runtime,
  // not bundled into the server chunk.
  serverExternalPackages: ["minio"],
  outputFileTracingIncludes: {
    "/*": ["./data/**/*", "./seed/media/**/*"],
    "/api/media/**/*": ["./seed/media/**/*"],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
