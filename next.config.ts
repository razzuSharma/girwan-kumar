/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/login", destination: "/admin/login", permanent: false },
      { source: "/doctor", destination: "/admin/login", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/**",
      },
      {
        protocol: "https",
        hostname: "**", // allow all https domains
      },
    ],
  },
};

module.exports = nextConfig;
