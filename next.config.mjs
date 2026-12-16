import { securityHeaders } from './src/lib/security-headers.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pacote da VPS (F4-T4): só o build de deploy/empacotar.sh liga isto.
  ...(process.env.NEXT_STANDALONE === 'true' ? { output: 'standalone' } : {}),
  images: { unoptimized: true },
  reactStrictMode: false,
  // Cabeçalhos de segurança (tarefa F2-T5). A lista mora em src/lib/security-headers.mjs, que
  // também é o que o teste lê.
  async headers() {
    return securityHeaders({ development: process.env.NODE_ENV === 'development' });
  },
};

export default nextConfig;
