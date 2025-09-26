/** @type {import('next').NextConfig} */
const nextConfig = {
  // Removed static export to enable API routes, middleware, and dynamic rendering
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
};

module.exports = nextConfig;
