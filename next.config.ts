import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  trailingSlash: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'hejhrqxbslwwsfjfwyeo.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/about.html', destination: '/about-us/', permanent: true },
      { source: '/projects.html', destination: '/projects/', permanent: true },
      { source: '/gallery.html', destination: '/gallery/', permanent: true },
      { source: '/blog.html', destination: '/blog/', permanent: true },
      { source: '/contact.html', destination: '/contact-us/', permanent: true },
      { source: '/project-rajpura.html', destination: '/projects/rajpura-phase-1/', permanent: true },
      { source: '/project-kanshraipur.html', destination: '/projects/kanshraipur/', permanent: true },
      { source: '/projects/kansraipur', destination: '/projects/kanshraipur/', permanent: true },
      { source: '/project-ugapur.html', destination: '/projects/ugapur-bhadohi/', permanent: true },
      { source: '/project-chauri.html', destination: '/projects/chauri-bazar/', permanent: true },
      { source: '/project-gosai.html', destination: '/projects/gosai-bazar-gyanpur/', permanent: true },
      { source: '/project-parjapatpur.html', destination: '/projects/parjapatpur-bhadohi/', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/css/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/js/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
        ],
      },
      {
        source: '/property-bazaar/dashboard/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/property-bazaar/login/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/property-bazaar/signup/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/property-bazaar/reset-password/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/property-submitted/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', destination: '/index.html' },
        { source: '/about-us', destination: '/about-us/index.html' },
        { source: '/about-us/', destination: '/about-us/index.html' },
        { source: '/projects', destination: '/projects/index.html' },
        { source: '/projects/', destination: '/projects/index.html' },
        { source: '/projects/:slug([^/.]+)', destination: '/projects/:slug/index.html' },
        { source: '/projects/:slug([^/.]+)/', destination: '/projects/:slug/index.html' },
        { source: '/gallery', destination: '/gallery/index.html' },
        { source: '/gallery/', destination: '/gallery/index.html' },
        { source: '/reviews', destination: '/reviews/index.html' },
        { source: '/reviews/', destination: '/reviews/index.html' },
        { source: '/blog', destination: '/blog/index.html' },
        { source: '/blog/', destination: '/blog/index.html' },
        { source: '/blog/:slug([^/.]+)', destination: '/blog/:slug/index.html' },
        { source: '/blog/:slug([^/.]+)/', destination: '/blog/:slug/index.html' },
        { source: '/contact-us', destination: '/contact-us/index.html' },
        { source: '/contact-us/', destination: '/contact-us/index.html' },
        { source: '/privacy-policy', destination: '/privacy-policy/index.html' },
        { source: '/privacy-policy/', destination: '/privacy-policy/index.html' },
        { source: '/terms-and-conditions', destination: '/terms-and-conditions/index.html' },
        { source: '/terms-and-conditions/', destination: '/terms-and-conditions/index.html' },
      ],
    };
  },
};

export default nextConfig;
