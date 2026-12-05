import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
