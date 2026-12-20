// Abertura (F6-T6, C5): o cadastro só abre no pacote montado com NEXT_PUBLIC_PRELAUNCH=off. Sem isso, continua fechado.
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

beforeEach(() => { vi.resetModules(); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
const chave = async (valor?: string) => { if (valor !== undefined) vi.stubEnv('NEXT_PUBLIC_PRELAUNCH', valor); return import('@/lib/prelaunch'); };

it('só o valor exato "off" abre; sem valor ou com outro, fica fechado', async () => {
  for (const valor of [undefined, '', 'on', 'false', 'OFF', '0']) { vi.resetModules(); expect((await chave(valor)).PRELAUNCH, String(valor)).toBe(true); }
  vi.resetModules(); expect((await chave('off')).PRELAUNCH).toBe(false);
});

describe('site aberto', () => {
  it('mycardap.io atende cadastro, admin, convite e as rotas deles', async () => {
    const { prelaunchGate } = await chave('off');
    for (const path of ['/', '/cadastro', '/convite/abc', '/login', '/admin', '/admin/login', '/api/auth/register', '/api/platform-admin/login', '/denunciar'])
      expect(prelaunchGate('mycardap.io', path), path).toBeNull();
  });
  it('www continua indo para o endereço principal, com o plano escolhido', async () => {
    await chave('off');
    const { proxy } = await import('../src/proxy');
    for (const path of ['/cadastro?plan=pro', '/admin', '/api/auth/register']) {
      const response = proxy(new NextRequest(`https://www.mycardap.io${path}`, { headers: { host: 'www.mycardap.io' } }));
      expect(response.status, path).toBe(308);
      expect(response.headers.get('location'), path).toBe(`https://mycardap.io${path}`);
    }
  });
  it('a página oferece os três planos e não fala mais em lista de espera', async () => {
    await chave('off');
    const { default: HomePage } = await import('@/app/page');
    const html = renderToStaticMarkup(<HomePage />);
    for (const plano of ['basic', 'essential', 'pro']) expect(html, plano).toContain(`/cadastro?plan=${plano}`);
    expect(html).toContain('Começar agora');
    expect(html).not.toMatch(/lista de espera|#lista|ainda não abriu|Estamos nos últimos ajustes|Em breve/i);
  }, 30_000); // Carrega a página inteira; com a máquina ocupada passa de 5 s.
  it('o cadastro só aceita o próprio site', async () => {
    await chave('off');
    vi.stubEnv('SITE_ORIGIN', 'https://mycardap.io'); vi.stubEnv('PLATFORM_API_URL', 'http://127.0.0.1:8887');
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: true })));
    const { POST } = await import('@/app/api/auth/register/route');
    const enviar = (origin: string) => POST(new Request('http://127.0.0.1:3101/api/auth/register', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: '{}' }));
    expect((await enviar('https://mycardap.io')).status).toBe(200);
    expect((await enviar('https://outro.example')).status).toBe(403);
  });
});
