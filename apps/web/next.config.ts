import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@aetheria/ui', '@aetheria/core'],
  reactStrictMode: true,
};

export default nextConfig;
