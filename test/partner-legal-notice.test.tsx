// Novo aceite no portal do afiliado (spec Anfc-Cardapios/docs/superpowers/specs/2026-12-12-aceite-versionado-design.md, seção 5).
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import PartnerLegalNotice, { PartnerLegalNoticeView } from '@/components/partner/PartnerLegalNotice';
import { acceptPending, loadPending, type PendingDocument } from '@/lib/legal-notice';
import { affiliatePathAllowed } from '@/lib/affiliate-paths';
import { GET, POST } from '@/app/api/affiliates/[...path]/route';

const terms: PendingDocument = { document: 'affiliate_terms', version: '0.4', date: '02/12/2026', url: 'https://mycardap.io/termos-de-afiliados' };
const privacy: PendingDocument = { document: 'privacy_policy', version: '0.8', date: '12/12/2026', url: 'https://mycardap.io/politica-de-privacidade' };
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));

describe('faixa no portal do afiliado', () => {
  it('aparece com a pendência, com o link para ler e o botão de aceitar', () => {
    const html = renderToStaticMarkup(<PartnerLegalNoticeView pending={[terms, privacy]} busy={false} error={null} onAccept={() => {}} />);
    expect(html).toContain('Os Termos do Programa de Afiliados mudaram (versão 0.4, de 02/12/2026).');
    expect(html).toContain('A Política de Privacidade mudou (versão 0.8, de 12/12/2026).');
    expect(html).toContain('href="https://mycardap.io/termos-de-afiliados"');
    expect(html).toContain('Li e aceito');
    expect(html).toContain('role="status"');
  });
  it('sem pendência (ou antes de carregar) não mostra nada', () => {
    expect(renderToStaticMarkup(<PartnerLegalNoticeView pending={[]} busy={false} error={null} onAccept={() => {}} />)).toBe('');
    expect(renderToStaticMarkup(<PartnerLegalNotice />)).toBe('');
  });
  it('mostra o erro e desabilita o botão enquanto envia', () => {
    expect(renderToStaticMarkup(<PartnerLegalNoticeView pending={[terms]} busy={false} error="Não foi possível registrar o aceite. Tente de novo." onAccept={() => {}} />)).toContain('Não foi possível registrar o aceite. Tente de novo.');
    expect(renderToStaticMarkup(<PartnerLegalNoticeView pending={[terms]} busy={true} error={null} onAccept={() => {}} />)).toMatch(/<button[^>]*disabled=""/);
  });
  it('o portal mostra a faixa só com o afiliado logado', () => {
    const page = readFileSync('src/app/partner/login/page.tsx', 'utf8');
    expect(page).toContain('<PartnerLegalNotice/>');
    expect(page.indexOf('<PartnerLegalNotice/>')).toBeGreaterThan(page.indexOf('dashboard?<>'));
    expect(page.indexOf('<PartnerLegalNotice/>')).toBeLessThan(page.indexOf('Entrar como afiliado'));
  });
  it('busca e aceita pelas rotas do afiliado, nunca pelas do restaurante', async () => {
    const fetcher = vi.fn(() => json({ pending: [terms] }));
    expect(await loadPending(fetcher as never, '/api/affiliates')).toEqual([terms]);
    expect(fetcher).toHaveBeenCalledWith('/api/affiliates/legal/pending', expect.objectContaining({ cache: 'no-store' }));
    const ok = vi.fn(() => json({ success: true }));
    expect(await acceptPending(ok as never, [terms, privacy], '/api/affiliates')).toEqual({ pending: [], error: null });
    expect(ok).toHaveBeenCalledWith('/api/affiliates/legal/accept', expect.objectContaining({ method: 'POST', body: JSON.stringify({ documents: ['affiliate_terms', 'privacy_policy'] }) }));
    expect((await acceptPending((() => json({}, 500)) as never, [terms], '/api/affiliates')).pending).toEqual([terms]);
  });
});

describe('proxy do portal do afiliado', () => {
  it('libera as duas rotas novas, cada uma só no seu método', () => {
    expect(affiliatePathAllowed('GET', ['legal', 'pending'])).toBe(true);
    expect(affiliatePathAllowed('POST', ['legal', 'accept'])).toBe(true);
    expect(affiliatePathAllowed('POST', ['legal', 'pending'])).toBe(false);
    expect(affiliatePathAllowed('GET', ['legal', 'accept'])).toBe(false);
  });
  it('mantém o que já existia e recusa o resto e a travessia', () => {
    for (const path of ['dashboard', 'ledger']) expect(affiliatePathAllowed('GET', [path])).toBe(true);
    for (const path of ['login', 'logout', 'password/change', 'password/reset']) expect(affiliatePathAllowed('POST', path.split('/'))).toBe(true);
    expect(affiliatePathAllowed('GET', ['legal'])).toBe(false);
    expect(affiliatePathAllowed('GET', ['legal', 'pending', 'x'])).toBe(false);
    expect(affiliatePathAllowed('GET', ['legal', '..', 'pending'])).toBe(false);
    expect(affiliatePathAllowed('PUT', ['legal', 'accept'])).toBe(false);
  });
  it('a rota do site repassa as duas e responde 404 para o que não está na lista', async () => {
    const context = (path: string[]) => ({ params: Promise.resolve({ path }) });
    expect((await GET(new Request('http://localhost:3000/api/affiliates/legal/other'), context(['legal', 'other']))).status).toBe(404);
    expect((await POST(new Request('http://localhost:3000/api/affiliates/legal/pending', { method: 'POST' }), context(['legal', 'pending']))).status).toBe(404);
  });
});
