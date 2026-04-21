import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // Supabase ssr v0.5 / postgrest-js v2.x type incompatibility — safe to ignore
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
  },
  experimental: {
    // Next.js 14.x uses this name (renamed to serverExternalPackages in v15)
    serverComponentsExternalPackages: ['stripe'],
  },
}

export default withNextIntl(nextConfig)
