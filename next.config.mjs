/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Ship the admin panel's saved catalog (data/) with the server bundle so
  // Vercel can read it at runtime. Customer orders stay out of git.
  outputFileTracingIncludes: {
    "/**": ["./data/**/*"],
  },
};

export default nextConfig;
