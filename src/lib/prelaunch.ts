// Pré-lançamento (LANDING-T4, pedido do João em 17/12/2026): enquanto o sistema não abre, a página
// inicial oferece a lista de espera no lugar do cadastro, e o endereço público só atende a página,
// os textos legais, a denúncia de conteúdo, a própria lista e o programa de parceiros. Cadastro e admin continuam no endereço de
// homologação. O padrão é fechado. O cadastro só abre no pacote da produção montado com "aberto"
// (deploy/empacotar.sh do sistema), que grava NEXT_PUBLIC_PRELAUNCH=off na montagem: assim um pacote comum,
// inclusive o da homologação, nunca abre o cadastro por engano.
import { affiliatePathAllowed } from '@/lib/affiliate-paths';
import { AFFILIATES_OPEN } from '@/lib/affiliate-program';

export const PRELAUNCH: boolean = process.env.NEXT_PUBLIC_PRELAUNCH !== 'off';
export const WAITLIST_ANCHOR = '/#lista';
export const PUBLIC_ORIGIN = 'https://mycardap.io';
const PUBLIC_HOSTS = ['mycardap.io', 'www.mycardap.io'];
const OPEN_PATHS = new Set(['/', '/termos-de-uso', '/termos-do-cliente', '/termos-de-afiliados', '/politica-de-privacidade', '/politica-de-cookies', '/denunciar', '/api/public/waitlist', '/api/public/report']);
// Programa de parceiros aberto desde já (pedido do João em 17/12/2026): página, portal, link de indicação
// e as rotas deles. Das rotas do afiliado, só as da lista fechada de affiliate-paths.ts.
const PARTNER_PATHS = new Set(['/parceiros', '/partner/login', '/partner/reset', '/api/partners/apply']);
const REFERRAL = /^\/r\/[A-Za-z0-9_-]{2,64}$/;
const PUBLIC_FILE = /^\/(?:(?:landing|images|images\/landing|fonts)\/)?[\w-]+\.(?:png|webp|svg|ico|ttf|txt)$/;

/** O que fazer com um pedido no endereço público: null deixa passar. Só passa o que está na lista. */
export function prelaunchGate(host: string | null, path: string): null | { status: 404 } | { status: 307 | 308; location: string } {
  const name = (host || '').toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
  if (!PUBLIC_HOSTS.includes(name)) return null;
  // Aberto, tudo passa, mas sempre no endereço principal: do www, o cadastro seria recusado pela origem.
  if (!PRELAUNCH) return name === 'www.mycardap.io' ? { status: 308, location: `${PUBLIC_ORIGIN}${path}` } : null;
  const affiliate = path.startsWith('/api/affiliates/') ? path.slice(16).split('/') : null;
  const partner = PARTNER_PATHS.has(path) || REFERRAL.test(path) || (!!affiliate && (affiliatePathAllowed('GET', affiliate) || affiliatePathAllowed('POST', affiliate)));
  if (path.startsWith('/api/') || path === '/api') return OPEN_PATHS.has(path) || partner ? null : { status: 404 };
  if (path === '/admin' || path.startsWith('/admin/')) return { status: 404 };
  const open = OPEN_PATHS.has(path) || partner || PUBLIC_FILE.test(path);
  if (!open) return { status: 307, location: `${PUBLIC_ORIGIN}${WAITLIST_ANCHOR}` };
  return name === 'www.mycardap.io' ? { status: 308, location: `${PUBLIC_ORIGIN}${path}` } : null;
}

/** Para onde vai quem chega pelo link do afiliado: antes do lançamento, no endereço público, à lista de espera. */
export function referralDestination(host: string | null, code: string): string {
  const name = (host || '').toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
  const ref = encodeURIComponent(code);
  const list = PRELAUNCH && PUBLIC_HOSTS.includes(name);
  if (!AFFILIATES_OPEN) return list ? WAITLIST_ANCHOR : '/cadastro';
  return list ? `/?ref=${ref}${WAITLIST_ANCHOR.slice(1)}` : `/cadastro?ref=${ref}`;
}
