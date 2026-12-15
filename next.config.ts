import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    ignoreIssue: [
      { path: '**/public/uploads/**' },
    ],
  },
  webpack: (config) => {
    config.watchOptions = {
      ...config.watchOptions,
      ignored: ['**/public/uploads/**', '**/.git/**'],
    };
    return config;
  },
};

export default nextConfig;
