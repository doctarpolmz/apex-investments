/** @type {import('next').NextConfig} */
const nextConfig = {
  output: process.env.ELECTRON ? 'export' : undefined,
  trailingSlash: true,
  images: {
    unoptimized: process.env.ELECTRON === 'true',
    remotePatterns: [
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
    ],
  },
  env: {
    NEXT_PUBLIC_APP_VERSION: '1.0.0',
    NEXT_PUBLIC_APP_NAME: 'Apex Investment Syndicate Platform',
  },
  webpack: (config, { dev }) => {
    config.resolve.fallback = { fs: false, net: false, tls: false };
    // Disable filesystem cache in dev to prevent corruption on Windows
    if (dev) config.cache = false;
    return config;
  },
};

module.exports = nextConfig;
