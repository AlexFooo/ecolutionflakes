/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: the whole site is plain HTML in /out (works on any host, Netlify included)
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
