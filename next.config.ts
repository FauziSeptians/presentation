import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  compress: true,
  poweredByHeader: false,
  generateEtags: false,
  httpAgentOptions: {
    keepAlive: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'assets.fauziseptians.com',
      },
      {
        protocol: 'https',
        hostname: '**.fauziseptians.com',
      },
    ],
  },
};

export default withPayload(nextConfig);
