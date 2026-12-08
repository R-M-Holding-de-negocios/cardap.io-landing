// Cabeçalhos de segurança do site (tarefa F2-T5, no repositório do SaaS).
// Spec: Anfc-Cardapios/docs/superpowers/specs/2026-12-03-cabecalhos-seguranca-design.md.
// Arquivo .mjs porque o next.config.mjs precisa importá-lo sem passar por build.
// Teste: test/security-headers.test.ts.
//
// Esta lista é mais fechada que a do sistema (app.mycardap.io), e isso é de propósito: o site não
// mostra conteúdo de restaurante. Toda imagem, ícone e fonte vem de public/, não existe vídeo e
// não existe tempo real. Por isso aqui `img-src` não aceita https:, `media-src` é 'none' e
// `connect-src` é só 'self' (o site fala apenas com a própria API, pelo proxy). Se um dia o site
// mostrar foto de restaurante ou vídeo, estas três linhas são as que mudam.

/**
 * A CSP do site. O nonce é obrigatório (F2-T9): quem a monta é o proxy.ts, que sorteia um por
 * resposta. Sem nonce a única política possível seria a antiga, com 'unsafe-inline' no script, e
 * ninguém deve servir isso por descuido.
 * @param {{ development?: boolean, nonce?: string }} [options]
 */
export function contentSecurityPolicy({ development = false, nonce = '' } = {}) {
  if (!nonce) throw new Error('A CSP precisa do nonce da resposta (F2-T9): quem a monta é o proxy.ts.');
  const diretivas = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    // Script embutido não passa: o Next marca os scripts dele com o nonce da resposta e
    // 'strict-dynamic' deixa o script marcado carregar os pedaços da página (F2-T9).
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'none'",
    "font-src 'self' data:",
    `connect-src 'self'${development ? ' ws:' : ''}`,
    "frame-src 'none'",
    "worker-src 'self' blob:",
  ];
  if (!development) diretivas.push('upgrade-insecure-requests');
  return diretivas.join('; ');
}

/** Nada disto é usado pelo site; negar fecha a porta para script de terceiro. */
const PERMISSOES = ['camera', 'microphone', 'geolocation', 'payment', 'usb', 'midi', 'serial', 'bluetooth', 'display-capture', 'interest-cohort']
  .map(recurso => `${recurso}=()`).join(', ');

/** @param {{ development?: boolean }} [options] */
export function securityHeaders({ development = false } = {}) {
  // A CSP não entra aqui: quem a serve é o proxy.ts, com o nonce da resposta. Duas CSPs na mesma
  // resposta valem pela interseção, e a interseção de nonce com 'unsafe-inline' bloqueia tudo.
  const headers = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: PERMISSOES },
  ];
  // HSTS só em produção: em localhost ele passaria a exigir HTTPS de todo projeto da máquina.
  // Sem `preload`, que é entrada em lista do navegador e decisão do João.
  if (!development) headers.push({ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' });
  return [{ source: '/(.*)', headers }];
}
