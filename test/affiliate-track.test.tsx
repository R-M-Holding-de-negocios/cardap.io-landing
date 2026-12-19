// Veio de Anfc-Cardapios/frontend/test (tarefa F2-T3). No SaaS o rastreio da indicação era uma
// biblioteca no navegador (`lib/affiliate-track.ts`); aqui ele acontece no servidor, na própria
// rota /r/[code], que avisa a API e manda a pessoa para o cadastro com ?ref=.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PartnerTrafficSummary from '@/components/partner/PartnerTrafficSummary';

const redirecionado = vi.fn((_destino: string) => { throw new Error('NEXT_REDIRECT'); });
const naoAchou = vi.fn(() => { throw new Error('NEXT_NOT_FOUND'); });
vi.mock('next/navigation', () => ({ redirect: (destino: string) => redirecionado(destino), notFound: () => naoAchou() }));
// Aqui o programa está aberto; fechado (LANC-T6), ver affiliate-program.test.tsx.
vi.mock('@/lib/affiliate-program', () => ({ AFFILIATES_OPEN: true }));
let host = 'hml.mycardap.io';
vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'cf-connecting-ip': '203.0.113.9', host }) }));

describe('rota de indicação /r/[code]', () => {
  beforeEach(() => { redirecionado.mockClear(); naoAchou.mockClear(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

  it('avisa a API e manda para o cadastro com o código', async () => {
    vi.stubEnv('PLATFORM_API_URL', 'http://127.0.0.1:8787');
    vi.stubEnv('SITE_PROXY_SECRET', 'segredo-entre-o-site-e-a-api-com-32-caracteres');
    const chamadas: Request[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string | URL, init: RequestInit) => { chamadas.push(new Request(String(url), init)); return Response.json({ success: true }); }));
    const { default: ReferralPage } = await import('@/app/r/[code]/page');
    await expect(ReferralPage({ params: Promise.resolve({ code: 'ABCDEF123456' }) })).rejects.toThrow('NEXT_REDIRECT');
    expect(chamadas[0].url).toContain('/api/affiliates/track');
    expect(chamadas[0].method).toBe('POST');
    expect(await chamadas[0].json()).toEqual({ code: 'ABCDEF123456' });
    expect(chamadas[0].headers.get('x-site-proxy')).toBe('segredo-entre-o-site-e-a-api-com-32-caracteres');
    expect(redirecionado).toHaveBeenCalledWith('/cadastro?ref=ABCDEF123456');
  });

  it('API fora do ar não impede o cadastro', async () => {
    vi.stubEnv('PLATFORM_API_URL', 'http://127.0.0.1:8787');
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('sem rede'); }));
    const { default: ReferralPage } = await import('@/app/r/[code]/page');
    await expect(ReferralPage({ params: Promise.resolve({ code: 'ABCDEF123456' }) })).rejects.toThrow('NEXT_REDIRECT');
    expect(redirecionado).toHaveBeenCalledWith('/cadastro?ref=ABCDEF123456');
  });

  it('antes do lançamento, no endereço público, leva para a lista de espera com o código', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: true })));
    host = 'mycardap.io';
    try {
      const { default: ReferralPage } = await import('@/app/r/[code]/page');
      await expect(ReferralPage({ params: Promise.resolve({ code: 'ABCDEF123456' }) })).rejects.toThrow('NEXT_REDIRECT');
      expect(redirecionado).toHaveBeenCalledWith('/?ref=ABCDEF123456#lista');
    } finally { host = 'hml.mycardap.io'; }
  });

  it('código fora do formato não existe', async () => {
    const { default: ReferralPage } = await import('@/app/r/[code]/page');
    await expect(ReferralPage({ params: Promise.resolve({ code: 'a b' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    expect(redirecionado).not.toHaveBeenCalled();
  });
});

it('separa acesso ao link de teste e de assinatura ativa', () => {
  const html = renderToStaticMarkup(<PartnerTrafficSummary linkVisits={12} trialCount={2} activeSubscriptionCount={3} waitlistCount={4} />);
  for (const texto of ['Acessos ao link', 'brutos', 'Restaurantes em teste', 'Assinaturas ativas', 'Na lista de espera', '>4<']) expect(html).toContain(texto);
});
