/** @type {import('next').NextConfig} */
const nextConfig = {
  output: process.env.ELECTRON ? 'export' : undefined,
  trailingSlash: true,
  images: {
    unoptimized: process.env.ELECTRON === 'true',
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
    ],
  },
  env: {
    NEXT_PUBLIC_APP_VERSION: '1.0.0',
    NEXT_PUBLIC_APP_NAME: 'Apex Investment Syndicate Platform',
  },
  webpack: (config) => {
    config.resolve.fallback = { fs: false, net: false, tls: false };
    return config;
  },
};

module.exports = nextConfig;
