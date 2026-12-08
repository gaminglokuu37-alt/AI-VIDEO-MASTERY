import type { NextConfig } from 'next';

const isGitHubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig: NextConfig = {
  ...(isGitHubPages ? { output: 'export', trailingSlash: true } : {}),
  images: {
    unoptimized: true,
  },
  basePath: isGitHubPages ? '/AI-VIDEO-MASTERY' : undefined,
  assetPrefix: isGitHubPages ? '/AI-VIDEO-MASTERY' : undefined,
};

export default nextConfig;
