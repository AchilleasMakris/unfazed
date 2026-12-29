import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Every page is static. Cache Components is off on purpose: it keeps old routes mounted in a
  // hidden <Activity>, and the motion engine queries the live document for the current page only.
  cacheComponents: false,
  poweredByHeader: false,
  // Two root layouts, so unknown addresses need a page of their own to be sent as ready HTML.
  experimental: { globalNotFound: true },
  headers: async () => [{
    source: '/:path*',
    headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ],
  }],
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85],
    // Pictures that were uploaded in the CMS.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io', pathname: '/images/**' }],
    deviceSizes: [390, 640, 828, 1080, 1440, 1920, 2560],
  },
};

export default nextConfig;
