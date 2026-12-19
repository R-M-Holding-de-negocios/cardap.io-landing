// Lista fechada do proxy do portal do afiliado (src/app/api/affiliates/[...path]/route.ts):
// só estas rotas da API alcançam o afiliado, cada uma no seu método.
const GET_PATHS = new Set(['dashboard', 'ledger', 'legal/pending', 'tax-profile', 'pix-key']);
const POST_PATHS = new Set(['login', 'logout', 'password/change', 'password/reset', 'legal/accept', 'tax-profile', 'pix-key', 'appeals']);

export function affiliatePathAllowed(method: string, path: string[]): boolean {
  if (path.some(part => !part || part === '.' || part === '..')) return false;
  const key = path.join('/');
  return (method === 'GET' ? GET_PATHS : method === 'POST' ? POST_PATHS : new Set<string>()).has(key);
}
