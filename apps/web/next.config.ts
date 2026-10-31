import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@aetheria/ui', '@aetheria/core'],
  reactStrictMode: true,
  serverExternalPackages: ['@xenova/transformers', 'onnxruntime-node', 'sharp'],
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      sharp$: false,
      'onnxruntime-node$': false,
    };
    return config;
  },
};

export default nextConfig;
