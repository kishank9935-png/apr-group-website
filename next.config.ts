import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: process.env.VERCEL ? undefined : 'standalone',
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
        { source: '/', destination: '/api/static-page/' },
        { source: '/about-us', destination: '/api/static-page/about-us/' },
        { source: '/about-us/', destination: '/api/static-page/about-us/' },
        { source: '/projects', destination: '/api/static-page/projects/' },
        { source: '/projects/', destination: '/api/static-page/projects/' },
        { source: '/projects/:slug([^/.]+)', destination: '/api/static-page/projects/:slug/' },
        { source: '/projects/:slug([^/.]+)/', destination: '/api/static-page/projects/:slug/' },
        { source: '/gallery', destination: '/api/static-page/gallery/' },
        { source: '/gallery/', destination: '/api/static-page/gallery/' },
        { source: '/reviews', destination: '/api/static-page/reviews/' },
        { source: '/reviews/', destination: '/api/static-page/reviews/' },
        { source: '/blog', destination: '/api/static-page/blog/' },
        { source: '/blog/', destination: '/api/static-page/blog/' },
        { source: '/blog/:slug([^/.]+)', destination: '/api/static-page/blog/:slug/' },
        { source: '/blog/:slug([^/.]+)/', destination: '/api/static-page/blog/:slug/' },
        { source: '/contact-us', destination: '/api/static-page/contact-us/' },
        { source: '/contact-us/', destination: '/api/static-page/contact-us/' },
        { source: '/privacy-policy', destination: '/api/static-page/privacy-policy/' },
        { source: '/privacy-policy/', destination: '/api/static-page/privacy-policy/' },
        { source: '/terms-and-conditions', destination: '/api/static-page/terms-and-conditions/' },
        { source: '/terms-and-conditions/', destination: '/api/static-page/terms-and-conditions/' },
      ],
    };
  },
};

export default nextConfig;
