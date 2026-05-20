// ============================================================
// FILE 8: next.config.js
// Konfigurasi Next.js untuk production
// ============================================================
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Izinkan gambar dari Supabase Storage
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },

  // Header keamanan
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',           value: 'DENY' },
          { key: 'X-Content-Type-Options',    value: 'nosniff' },
          { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',        value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },

  // Redirect www ke non-www
  async redirects() {
    return [
      {
        source:      '/',
        has:         [{ type: 'host', value: 'www.privattilawati.id' }],
        destination: 'https://privattilawati.id',
        permanent:   true,
      },
    ]
  },

  // Aktifkan compression
  compress:           true,
  poweredByHeader:    false,
  reactStrictMode:    true,
}

module.exports = nextConfig