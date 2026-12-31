import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  outputFileTracingIncludes: {
    // The photo database and Keystatic's content are read via fs, which
    // Vercel's file tracer can't see; without this they'd be pruned from the
    // deployment for anything rendered at request time.
    '/**': ['./data/photos.db', './content/**'],
  },
  // Require better-sqlite3 at runtime (native module, not bundled) under both
  // Turbopack and webpack.
  serverExternalPackages: ['better-sqlite3'],
  // About and Work are now a view of the home page; old links and search results land there.
  async redirects() {
    return [
      ...['/work', '/about'].map((source) => ({ source, destination: '/?know=work&by=time', permanent: true })),
      // It became a chapter of The House's guide.
      { source: '/writing/how-this-site-works', destination: '/writing/projects/house/how-this-site-works', permanent: true },
    ]
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'plus.unsplash.com',
      },
    ],
  },
}

export default nextConfig
