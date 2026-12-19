// F3-T32: o padrão da tela de Restaurantes nas outras telas do admin (pedido do João em 01/12/2026:
// "ficou bom, faz nas outras").
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AffiliateTable from '@/components/platform-admin/AffiliateTable';
import SupportTable from '@/components/platform-admin/SupportTable';
import PayoutTable from '@/components/platform-admin/PayoutTable';
import AuditTable from '@/components/platform-admin/AuditTable';
import { auditActionLabel, dateTimeText, listQuery, monthText } from '@/lib/platform-admin-lists';
import { loadOverviewPanel } from '@/lib/platform-admin-overview';

const NOW = Date.parse('2026-12-01T15:00:00.000Z'), DAY = 24 * 60 * 60 * 1000;
const iso = (daysAgo: number) => new Date(NOW - daysAgo * DAY).toISOString();

describe('textos e consulta', () => {
  it('data com hora, mês do repasse e consulta sem filtro vazio', () => {
    expect(dateTimeText('2026-12-01T17:05:00.000Z')).toBe('01/12/2026, 14:05');
    expect(dateTimeText(null)).toBe('—');
    expect(monthText('2026-11')).toBe('11/2026');
    expect(listQuery('support', { sort: 'newest', query: '', status: 'OPEN', cursor: '' })).toBe('/api/platform-admin/support?limit=20&sort=newest&status=OPEN');
  });
  it('ação da auditoria em português, conforme o tipo do registro', () => {
    expect(auditActionLabel('restaurant', 'suspended')).toBe('Suspendeu o acesso');
    expect(auditActionLabel('affiliate', 'suspended')).toBe('Suspendeu o afiliado');
    expect(auditActionLabel('payout', 'payout_paid')).toBe('Registrou Pix pago');
    expect(auditActionLabel('restaurant', 'billing_checked')).toBe('Conferiu a cobrança no Asaas');
    expect(auditActionLabel('restaurant', 'acao_nova')).toBe('acao_nova');
  });
});

describe('tabelas com datas', () => {
  it('afiliados mostram o cadastro e a situação em português', () => {
    const html = renderToStaticMarkup(<AffiliateTable now={NOW} onSelect={() => {}} items={[{ id: 'a1', fullName: 'Ana', email: 'ana@example.com', code: 'ANA1', status: 'approved', createdAt: iso(5), restaurantCount: 2 }]} />);
    for (const text of ['Cadastro', '26/11/2026', 'há 5 dias', 'Aprovado']) expect(html, text).toContain(text);
  });
  it('atendimento mostra quando abriu e a última movimentação', () => {
    const row = { id: 't1', name: 'Bia', email: null, subject: 'Ajuda', message: 'texto', category: null, status: 'OPEN', source: 'public', establishmentId: null, assignedTo: null };
    const html = renderToStaticMarkup(<SupportTable now={NOW} onSelect={() => {}} items={[{ ...row, createdAt: iso(10), updatedAt: iso(1) }, { ...row, id: 't2', createdAt: iso(2), updatedAt: iso(2) }]} />);
    for (const text of ['Aberto em', 'Última movimentação', 'há 10 dias', 'ontem', 'Sem ação ainda']) expect(html, text).toContain(text);
  });
  it('repasses mostram o mês, a aprovação e a data do pagamento', () => {
    const html = renderToStaticMarkup(<PayoutTable onSelect={() => {}} onCancel={() => {}} onTransfer={() => {}} onCheck={() => {}} items={[{ id: 'p1', affiliateId: 'a1', email: 'ana@example.com', amountCents: 1500, period: '2026-11', status: 'paid', approvedAt: '2026-11-20T12:00:00.000Z', paidAt: '2026-11-22T12:00:00.000Z', reference: 'comprovante' }]} />);
    for (const text of ['11/2026', 'Aprovado em', '20/11/2026', 'Pago', 'em 22/11/2026']) expect(html, text).toContain(text);
    expect(html).not.toContain('2026-11<');
  });
  it('auditoria mostra o e-mail de quem fez e o nome do restaurante com link', () => {
    const html = renderToStaticMarkup(<AuditTable now={NOW} items={[{ id: 'x1', actorId: 'adm-1', actorEmail: 'joao@example.com', action: 'suspended', entityType: 'restaurant', entityId: 'r-1', entityName: 'Cantina', restaurantId: 'r-1', reason: 'teste', createdAt: iso(3) }]} />);
    for (const text of ['Quem fez', 'joao@example.com', 'Suspendeu o acesso', 'Restaurante', 'href="/admin/restaurants/r-1"', '>Cantina<', 'há 3 dias']) expect(html, text).toContain(text);
    // LANC-T5: o identificador só aparece dentro de "Ver detalhes".
    expect(html.split('<details')[0]).not.toContain('adm-1');
  });
});

describe('páginas', () => {
  const page = (name: string) => readFileSync(`src/app/admin/(panel)/${name}/page.tsx`, 'utf8');
  it('afiliados e atendimento: busca com espera, ordem, período e sem piscar', () => {
    for (const name of ['affiliates', 'support']) {
      const source = page(name);
      for (const text of ['SEARCH_WAIT_MS', "aria-busy={loading}", 'Limpar filtros', 'Ordenar por', 'PERIOD_OPTIONS.map']) expect(source, `${name}: ${text}`).toContain(text);
      expect(source, name).not.toContain('onChange={e=>{setQuery(e.target.value)');
    }
  });
  it('auditoria, repasses e eventos do Asaas: período ou datas e sem piscar', () => {
    for (const name of ['audit', 'payouts', 'asaas-events']) expect(page(name), name).toMatch(/aria-busy=\{loading\}/);
    expect(page('audit')).toContain('PERIOD_OPTIONS.map');
    expect(page('payouts')).toContain('PERIOD_OPTIONS.map');
  });
});

describe('visão geral', () => {
  it('espera os três blocos e um erro não derruba os outros', async () => {
    const answers: Record<string, unknown> = { '/api/platform-admin/metrics': { mrrCents: 1 }, '/api/platform-admin/overview': { restaurants: 3 } };
    const fetcher = (async (path: string) => path in answers ? new Response(JSON.stringify(answers[path])) : new Response('{}', { status: 500 })) as typeof fetch;
    const panel = await loadOverviewPanel(fetcher);
    expect(panel.queue).toBeNull();
    expect(panel.queueError).toContain('fila de atenção');
    expect(panel.metrics).toEqual({ mrrCents: 1 });
    expect(panel.data).toEqual({ restaurants: 3 });
    expect(panel.error).toBe('');
  });
});
