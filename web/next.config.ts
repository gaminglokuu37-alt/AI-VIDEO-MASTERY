import type { NextConfig } from 'next';

const isProd = process.env.NODE_ENV === 'production';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath: isProd ? '/AI-VIDEO-MASTERY' : undefined,
  assetPrefix: isProd ? '/AI-VIDEO-MASTERY' : undefined,
};

export default nextConfig;
