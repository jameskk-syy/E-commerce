/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optional: build into another folder (e.g. to test a build while `next dev` uses .next).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    domains: ["firebasestorage.googleapis.com", "lh3.googleusercontent.com"],
  },
};

module.exports = nextConfig;
