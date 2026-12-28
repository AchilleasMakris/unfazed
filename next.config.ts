import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Every page is static. Cache Components is off on purpose: it keeps old routes mounted in a
  // hidden <Activity>, and the motion engine queries the live document for the current page only.
  cacheComponents: false,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85],
    // Pictures that were uploaded in the CMS.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io', pathname: '/images/**' }],
    deviceSizes: [390, 640, 828, 1080, 1440, 1920, 2560],
  },
};

export default nextConfig;
