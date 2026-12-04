// @vitest-environment node
// CSP com nonce no site (tarefa F2-T9 do repositório Anfc-Cardapios).
// Spec: Anfc-Cardapios/docs/superpowers/specs/2026-12-04-csp-nonce-design.md.
// O site tem o cadastro (CNPJ, telefone, endereço), o portal do afiliado e o admin: nenhuma
// página dele pode aceitar script embutido, e o nonce tem de ser novo a cada resposta.
import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { contentSecurityPolicy, securityHeaders } from '../src/lib/security-headers.mjs';
import { proxy, config as proxyConfig } from '../src/proxy';

const diretivas = (politica: string) => new Map(
  politica.split(';').map(parte => parte.trim()).filter(Boolean)
    .map(parte => { const [nome, ...resto] = parte.split(/\s+/); return [nome, resto.join(' ')]; }),
);
const pedir = (caminho: string) => proxy(new NextRequest(`https://mycardap.io${caminho}`));
const nonceDa = (politica: string) => politica.match(/'nonce-([^']+)'/)?.[1];

describe('a política do site com nonce', () => {
  it('troca o script embutido pelo nonce e continua mais fechada que a do sistema', () => {
    const csp = diretivas(contentSecurityPolicy({ development: false, nonce: 'AbCd1234AbCd1234' }));
    expect(csp.get('script-src')).toContain("'nonce-AbCd1234AbCd1234'");
    expect(csp.get('script-src')).toContain("'strict-dynamic'");
    expect(csp.get('script-src')).not.toContain("'unsafe-inline'");
    // O que diferencia o site do sistema (F2-T5) segue valendo.
    expect(csp.get('media-src')).toBe("'none'");
    expect(csp.get('frame-ancestors')).toBe("'none'");
    expect(csp.get('connect-src')).toBe("'self'");
  });

  it('sem nonce não existe política: ninguém serve script embutido por descuido', () => {
    expect(() => contentSecurityPolicy({ development: false })).toThrow(/nonce/);
  });

  it('o next.config não serve mais CSP, para não haver duas na mesma resposta', () => {
    const nomes = securityHeaders({ development: false })[0].headers.map((h: { key: string }) => h.key);
    expect(nomes).not.toContain('Content-Security-Policy');
    expect(nomes).toEqual(expect.arrayContaining(['Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']));
  });
});

describe('o proxy do site', () => {
  it('serve CSP de nonce nas telas que o cliente, o afiliado e o admin usam', () => {
    for (const caminho of ['/', '/cadastro', '/parceiros', '/partner/login', '/admin/restaurants', '/r/ABCDEF123456']) {
      const politica = pedir(caminho).headers.get('content-security-policy')!;
      expect(nonceDa(politica), `${caminho} devia vir com nonce`).toBeTruthy();
      expect(diretivas(politica).get('script-src'), caminho).not.toContain("'unsafe-inline'");
    }
  });

  it('repassa o mesmo nonce para a página e sorteia um novo a cada pedido', () => {
    const resposta = pedir('/cadastro');
    const nonce = nonceDa(resposta.headers.get('content-security-policy')!);
    expect(resposta.headers.get('x-middleware-request-x-nonce')).toBe(nonce);
    const nonces = new Set([...Array(5)].map(() => nonceDa(pedir('/cadastro').headers.get('content-security-policy')!)!));
    expect(nonces.size).toBe(5);
    expect(Buffer.from([...nonces][0], 'base64').length).toBeGreaterThanOrEqual(16);
  });

  it('fica fora do que não é documento', () => {
    const fonte = JSON.stringify(proxyConfig.matcher);
    for (const fora of ['_next/static', '_next/image', 'favicon.ico', 'icon.png']) expect(fonte).toContain(fora);
  });
});
