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

/** @param {{ development?: boolean }} [options] */
export function contentSecurityPolicy({ development = false } = {}) {
  const diretivas = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    // Script e estilo embutidos: é como o Next hidrata a página. Sem nonce (que exigiria
    // middleware) não há como evitar; a CSP ainda impede script de outro host, `eval` em
    // produção, `<object>`, moldura de fora, troca de `<base>` e formulário enviando para fora.
    `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ''}`,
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
  const headers = [
    { key: 'Content-Security-Policy', value: contentSecurityPolicy({ development }) },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: PERMISSOES },
  ];
  // HSTS só em produção: em localhost ele passaria a exigir HTTPS de todo projeto da máquina.
  // Sem `preload`, que é entrada em lista do navegador e decisão do João.
  if (!development) headers.push({ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' });
  return [{ source: '/(.*)', headers }];
}
