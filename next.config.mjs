import { securityHeaders } from './src/lib/security-headers.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  reactStrictMode: false,
  // Cabeçalhos de segurança (tarefa F2-T5). A lista mora em src/lib/security-headers.mjs, que
  // também é o que o teste lê.
  async headers() {
    return securityHeaders({ development: process.env.NODE_ENV === 'development' });
  },
};

export default nextConfig;
