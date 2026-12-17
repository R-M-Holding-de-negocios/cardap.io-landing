// Pré-lançamento (LANDING-T4, pedido do João em 17/12/2026): enquanto o sistema não abre, a página
// inicial oferece a lista de espera no lugar do cadastro, e o endereço público só atende a página,
// os textos legais e a própria lista. Cadastro, admin e portal do parceiro continuam no endereço de
// homologação. No lançamento: PRELAUNCH = false e conferir /cadastro em mycardap.io.
export const PRELAUNCH: boolean = true;
export const WAITLIST_ANCHOR = '/#lista';
export const PUBLIC_ORIGIN = 'https://mycardap.io';
const PUBLIC_HOSTS = ['mycardap.io', 'www.mycardap.io'];
const OPEN_PATHS = new Set(['/', '/termos-de-uso', '/termos-do-cliente', '/termos-de-afiliados', '/politica-de-privacidade', '/politica-de-cookies', '/api/public/waitlist']);
const PUBLIC_FILE = /^\/(?:(?:landing|images|images\/landing|fonts)\/)?[\w-]+\.(?:png|webp|svg|ico|ttf|txt)$/;

/** O que fazer com um pedido no endereço público: null deixa passar. Só passa o que está na lista. */
export function prelaunchGate(host: string | null, path: string): null | { status: 404 } | { status: 307 | 308; location: string } {
  const name = (host || '').toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
  if (!PRELAUNCH || !PUBLIC_HOSTS.includes(name)) return null;
  if (path.startsWith('/api/') || path === '/api') return path === '/api/public/waitlist' ? null : { status: 404 };
  if (path === '/admin' || path.startsWith('/admin/')) return { status: 404 };
  const open = OPEN_PATHS.has(path) || PUBLIC_FILE.test(path);
  if (!open) return { status: 307, location: `${PUBLIC_ORIGIN}${WAITLIST_ANCHOR}` };
  return name === 'www.mycardap.io' ? { status: 308, location: `${PUBLIC_ORIGIN}${path}` } : null;
}
