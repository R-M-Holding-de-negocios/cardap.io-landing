// Pré-lançamento (LANDING-T4, 17/12/2026): mycardap.io mostra a página e a lista de espera, e mais nada.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { prelaunchGate } from '@/lib/prelaunch';
import { formatWhatsapp } from '@/components/landing/Waitlist';
import { POST } from '@/app/api/public/waitlist/route';
import { proxy } from '../src/proxy';

afterEach(() => { vi.unstubAllGlobals(); delete process.env.SITE_ORIGIN; delete process.env.PLATFORM_API_URL; });

describe('endereço público antes do lançamento', () => {
  it('abre a página, os textos legais, a lista e os arquivos', () => {
    for (const path of ['/', '/termos-de-uso', '/politica-de-privacidade', '/politica-de-cookies', '/api/public/waitlist', '/og-cardapio.png', '/landing/garcom.webp', '/fonts/dm-sans-400.ttf'])
      expect(prelaunchGate('mycardap.io', path), path).toBeNull();
  });
  it('fecha admin e API e leva cadastro, login e parceiros para a lista', () => {
    for (const path of ['/admin', '/admin/login', '/admin/x.png', '/api/auth/register', '/api/platform-admin/login', '/api/affiliates/me', '/api/affiliates/../platform-admin/login', '/api/partners/applyx'])
      expect(prelaunchGate('MYCARDAP.IO:443', path), path).toEqual({ status: 404 });
    for (const path of ['/cadastro', '/login', '/partner', '/partner/outra', '/r/abc.png', '/r/A', '/r/ABC/x', '/%61dmin', '//admin'])
      expect(prelaunchGate('mycardap.io', path), path).toEqual({ status: 307, location: 'https://mycardap.io/#lista' });
  });
  it('abre o programa de parceiros: página, portal, link de indicação e as rotas deles', () => {
    for (const path of ['/parceiros', '/partner/login', '/partner/reset', '/r/ABCDEF123456', '/r/abc_12-x', '/api/partners/apply', '/api/affiliates/login', '/api/affiliates/dashboard', '/api/affiliates/legal/pending', '/api/affiliates/password/reset'])
      expect(prelaunchGate('mycardap.io', path), path).toBeNull();
  });
  it('www vai para o endereço principal e a homologação continua inteira', () => {
    expect(prelaunchGate('www.mycardap.io', '/')).toEqual({ status: 308, location: 'https://mycardap.io/' });
    for (const host of ['hml.mycardap.io', 'localhost:3001', null]) expect(prelaunchGate(host, '/admin/login')).toBeNull();
  });
  it('o cabeçalho de prefetch não abre uma página fechada', () => {
    const response = proxy(new NextRequest('https://mycardap.io/cadastro', { headers: { host: 'mycardap.io', purpose: 'prefetch', 'next-router-prefetch': '1' } }));
    expect(response.status).toBe(307);
  });
});

describe('formulário da lista de espera', () => {
  it('formata o WhatsApp, inclusive colado com +55', () => {
    expect(formatWhatsapp('75999991234')).toBe('(75) 99999-1234');
    expect(formatWhatsapp('+55 75 99999-1234')).toBe('(75) 99999-1234');
    expect(formatWhatsapp('7532211234')).toBe('(75) 3221-1234');
    expect(formatWhatsapp('75')).toBe('75');
  });
  it('a rota aceita o endereço público e recusa outro site', async () => {
    process.env.SITE_ORIGIN = 'https://hml.mycardap.io'; process.env.PLATFORM_API_URL = 'http://127.0.0.1:8787';
    const call = vi.fn(async () => Response.json({ success: true })); vi.stubGlobal('fetch', call);
    const post = (origin: string) => POST(new Request('http://127.0.0.1:3001/api/public/waitlist', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: '{}' }));
    expect((await post('https://mycardap.io')).status).toBe(200);
    expect((await post('https://outro.example')).status).toBe(403);
    expect(call).toHaveBeenCalledTimes(1);
  });
});

it('o aviso de privacidade não abre sozinho sobre o formulário, mas só enquanto o site não tiver analytics nem publicidade', async () => {
  const { readFileSync } = await import('node:fs');
  expect(readFileSync('src/components/public/CookieConsent.tsx', 'utf8')).toContain('setOpen(!saved && !PRELAUNCH)');
  expect(readFileSync('src/app/layout.tsx', 'utf8')).not.toMatch(/gtag|googletagmanager|fbq|analytics/i);
});

it('a Política de Privacidade fala da lista de espera, e a empresa antiga saiu de todos os textos', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (route: string) => readFileSync(`src/app/${route}/page.tsx`, 'utf8');
  expect(read('politica-de-privacidade')).toContain('<strong>Lista de espera:</strong>');
  for (const route of ['politica-de-privacidade', 'termos-de-uso', 'termos-do-cliente', 'termos-de-afiliados']) {
    expect(read(route), route).toContain('70.657.332/0001-29');
    expect(read(route), route).not.toMatch(/57\.365\.327|JOAO VITOR/);
  }
});

describe('parceiros no endereço público', () => {
  it('candidatura e portal aceitam o endereço público e recusam outro site', async () => {
    process.env.SITE_ORIGIN = 'https://hml.mycardap.io'; process.env.PLATFORM_API_URL = 'http://127.0.0.1:8787';
    const call = vi.fn(async () => Response.json({ success: true })); vi.stubGlobal('fetch', call);
    const { POST: apply } = await import('@/app/api/partners/apply/route');
    const { POST: affiliates } = await import('@/app/api/affiliates/[...path]/route');
    const req = (path: string, origin: string) => new Request(`http://127.0.0.1:3001${path}`, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: '{}' });
    expect((await apply(req('/api/partners/apply', 'https://mycardap.io'))).status).toBe(200);
    expect((await apply(req('/api/partners/apply', 'https://outro.example'))).status).toBe(403);
    const login = (origin: string) => affiliates(req('/api/affiliates/login', origin), { params: Promise.resolve({ path: ['login'] }) });
    expect((await login('https://mycardap.io')).status).toBe(200);
    expect((await login('https://outro.example')).status).toBe(403);
    expect(call).toHaveBeenCalledTimes(2);
  });
  it('a lista de espera manda o código que veio no endereço', async () => {
    const { referralFromSearch } = await import('@/components/landing/Waitlist');
    expect(referralFromSearch('?ref=abcdef123456')).toBe('ABCDEF123456');
    expect(referralFromSearch('?ref=a%20b')).toBe('');
    expect(referralFromSearch('')).toBe('');
  });
});
