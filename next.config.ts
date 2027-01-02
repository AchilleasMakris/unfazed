import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Every page is a plain file in `out/`. Cloudflare serves them, and a small Worker sends the contact form.
  // The headers are in public/_headers, and the address of the editor in public/_redirects.
  output: 'export',
  // Cache Components is off on purpose: it keeps old routes mounted in a hidden <Activity>, and the
  // motion engine queries the live document for the current page only.
  cacheComponents: false,
  // Two root layouts, so unknown addresses need a page of their own to be sent as ready HTML.
  experimental: { globalNotFound: true },
  images: {
    // scripts/images.mjs makes the sizes after the build. Sanity makes its own.
    loader: 'custom',
    loaderFile: './src/images/loader.ts',
    deviceSizes: [390, 640, 828, 1080, 1440, 1920, 2560],
  },
};

export default nextConfig;
