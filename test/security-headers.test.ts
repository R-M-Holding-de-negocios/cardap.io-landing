// Cabeçalhos de segurança do site (tarefa F2-T5).
// Spec: Anfc-Cardapios/docs/superpowers/specs/2026-12-03-cabecalhos-seguranca-design.md.
// Confere a lista e confere que o next.config.mjs a usa — lista certa num arquivo que ninguém
// importa não protege ninguém.
import { describe, expect, it } from 'vitest';
import { contentSecurityPolicy, securityHeaders } from '../src/lib/security-headers.mjs';

// Desde a F2-T9 a CSP exige o nonce da resposta; aqui vale qualquer um, porque o que este teste
// confere são as outras diretivas (a do script tem teste próprio em csp-nonce.test.ts).
const NONCE = 'nonceDeTeste1234';

const comoMapa = (development: boolean) => {
  const regras = securityHeaders({ development });
  expect(regras).toHaveLength(1);
  expect(regras[0].source).toBe('/(.*)');
  return new Map(regras[0].headers.map((h: { key: string; value: string }) => [h.key, h.value]));
};
const diretivas = (development: boolean) => new Map(
  contentSecurityPolicy({ development, nonce: NONCE }).split(';').map(parte => parte.trim()).filter(Boolean)
    .map(parte => { const [nome, ...resto] = parte.split(/\s+/); return [nome, resto.join(' ')]; }),
);

describe('cabeçalhos do site', () => {
  it('serve os quatro cabeçalhos fixos da tarefa (a CSP vem do proxy)', () => {
    const mapa = comoMapa(false);
    expect(mapa.has('Content-Security-Policy'), 'a CSP vem do proxy.ts desde a F2-T9').toBe(false);
    expect(mapa.get('Strict-Transport-Security')).toBe('max-age=31536000; includeSubDomains');
    expect(mapa.get('X-Content-Type-Options')).toBe('nosniff');
    expect(mapa.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    for (const recurso of ['camera', 'microphone', 'geolocation', 'payment', 'usb', 'midi', 'serial', 'bluetooth', 'display-capture']) {
      expect(mapa.get('Permissions-Policy'), `${recurso} devia estar negado`).toContain(`${recurso}=()`);
    }
  });

  it('não entra na lista de preload do navegador sem o João', () => {
    expect(comoMapa(false).get('Strict-Transport-Security')).not.toContain('preload');
  });

  it('em desenvolvimento não exige HTTPS de localhost e deixa o recarregamento funcionar', () => {
    expect(comoMapa(true).has('Strict-Transport-Security')).toBe(false);
    expect(diretivas(true).get('script-src')).toContain("'unsafe-eval'");
    expect(diretivas(true).get('connect-src')).toContain('ws:');
    expect(contentSecurityPolicy({ development: true, nonce: NONCE })).not.toContain('upgrade-insecure-requests');
  });
});

describe('o site é mais fechado que o sistema, de propósito', () => {
  const csp = diretivas(false);
  it('imagem, vídeo e conexão só do próprio site', () => {
    // Toda imagem, ícone e fonte do site vem de public/. Não existe vídeo nem tempo real aqui.
    expect(csp.get('img-src')).toBe("'self' data: blob:");
    expect(csp.get('media-src')).toBe("'none'");
    expect(csp.get('connect-src')).toBe("'self'");
  });

  it('o site não pode ser emoldurado nem emoldurar', () => {
    expect(csp.get('frame-ancestors')).toBe("'none'");
    expect(csp.get('frame-src')).toBe("'none'");
  });

  it('fecha o que não é usado e força HTTPS em produção', () => {
    expect(csp.get('default-src')).toBe("'self'");
    expect(csp.get('object-src')).toBe("'none'");
    expect(csp.get('base-uri')).toBe("'self'");
    expect(csp.get('form-action')).toBe("'self'");
    expect(csp.get('script-src')).not.toContain("'unsafe-eval'");
    expect(contentSecurityPolicy({ development: false, nonce: NONCE })).toContain('upgrade-insecure-requests');
  });
});

describe('a configuração do Next serve os cabeçalhos', () => {
  // Importa o próprio next.config.mjs e chama o headers() dele: é a resposta que o Next vai
  // servir, não só a lista do módulo. Lista certa num arquivo que ninguém usa não protege.
  it('o headers() do next.config devolve a lista do módulo', async () => {
    const config = (await import('../next.config.mjs')).default;
    // headers() é opcional no tipo NextConfig; aqui ele existe, e é justamente o que se testa.
    const regras = await config.headers!();
    expect(regras).toEqual(securityHeaders({ development: process.env.NODE_ENV === 'development' }));
    const mapa = new Map(regras[0].headers.map((h: { key: string; value: string }) => [h.key, h.value]));
    expect(mapa.get('X-Content-Type-Options')).toBe('nosniff');
  });
});
