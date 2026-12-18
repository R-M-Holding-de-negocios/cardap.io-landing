// Prioridade 2, parte C: descontos do repasse, nota do CNPJ, RPA e tabelas de imposto.
// Spec no repositório do SaaS: docs/superpowers/specs/2026-12-18-repasse-retencoes-design.md.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PayoutTable, { type PayoutRow } from '@/components/platform-admin/PayoutTable';
import { AffiliateLedgerView, type Payout } from '@/components/partner/AffiliateLedger';
import { PayoutSummary } from '@/components/platform-admin/PayoutApproval';
import { RpaDocument } from '@/components/platform-admin/RpaDocument';
import { TaxTableCard } from '@/components/platform-admin/TaxTables';
import { ADMIN_GROUPS } from '@/components/platform-admin/AdminShell';
import { cents, reais, tableFromForm, formFromTable, type TaxTable } from '@/lib/payout-taxes';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';
import { auditActionLabel } from '@/lib/platform-admin-lists';

const plain = (html: string) => html.replace(/\u00a0/g, ' ').replace(/<!-- -->/g, '');
const row = (extra: Partial<PayoutRow> = {}): PayoutRow => ({
  id: 'p1', affiliateId: 'a1', email: 'ana@example.com', amountCents: 10000, period: '2026-11', status: 'approved', approvedAt: '2026-12-10T12:00:00.000Z', paidAt: null, reference: null,
  personType: 'PF', inssCents: 1100, irrfCents: 0, issCents: 0, otherCents: 0, netCents: 8900, awaitingInvoice: 0, ...extra,
});
const draw = (item: PayoutRow) => plain(renderToStaticMarkup(<PayoutTable items={[item]} onSelect={() => {}} onCancel={() => {}} onTransfer={() => {}} onCheck={() => {}} onInvoice={() => {}} />));
const irrf: TaxTable = { id: 'irrf-2026', kind: 'IRRF', validFrom: '2026-01', validTo: '2026-12', source: 'Receita Federal', confirmed: 0, confirmedAt: null, data: {
  brackets: [{ upToCents: 242880, rateBps: 0, deductCents: 0 }, { upToCents: null, rateBps: 2750, deductCents: 90873 }], simplifiedCents: 60720, reduction: { fullUpToCents: 500000, upToCents: 735000, baseCents: 97862, factorPpm: 133145 } } };

describe('tela de Repasses', () => {
  it('mostra o bruto, cada desconto e o valor do Pix', () => {
    const html = draw(row());
    expect(html).toContain('R$ 100,00'); expect(html).toContain('INSS: R$ 11,00'); expect(html).toContain('Pix: R$ 89,00'); expect(html).toContain('Enviar Pix');
    expect(html).not.toContain('ISS: ');
  });
  it('CNPJ sem nota só pode registrar a nota ou cancelar', () => {
    const html = draw(row({ personType: 'PJ', inssCents: 0, netCents: 10000, awaitingInvoice: 1 }));
    expect(html).toContain('Registrar nota do afiliado'); expect(html).toContain('Cancelar reserva');
    expect(html).not.toContain('Enviar Pix'); expect(html).not.toContain('Registrar Pix realizado');
  });
  it('o RPA aparece só em repasse pago de CPF com descontos', () => {
    const paid = { status: 'paid', paidAt: '2026-12-11T12:00:00.000Z', reference: 'E123' };
    expect(draw(row(paid))).toContain('href="/admin/payouts/p1/rpa"');
    expect(draw(row({ ...paid, personType: 'PJ' }))).not.toContain('/rpa');
    expect(draw(row({ ...paid, netCents: null }))).not.toContain('/rpa');
    expect(draw(row())).not.toContain('/rpa');
  });
  it('repasse de antes das regras pede para refazer', () => {
    const html = draw(row({ netCents: null, personType: null }));
    expect(html).toContain('aprove de novo'); expect(html).not.toContain('Enviar Pix');
  });
});

describe('extrato do afiliado', () => {
  const payout = (extra: Partial<Payout>): Payout => ({ id: 'p1', amountCents: 10000, period: '2026-11', status: 'approved', approvedAt: '2026-12-10T12:00:00.000Z', paidAt: null, canceledAt: null, reference: null, ...extra });
  const view = (item: Payout) => plain(renderToStaticMarkup(<AffiliateLedgerView commissions={[]} payouts={[item]} />));
  it('mostra bruto, descontos e líquido', () => {
    const html = view(payout({ inssCents: 1100, irrfCents: 0, netCents: 8900 }));
    expect(html).toContain('INSS: R$ 11,00'); expect(html).toContain('Você recebe: R$ 89,00');
  });
  it('pede a nota ao CNPJ, com os dados da empresa', () => {
    const html = view(payout({ netCents: 10000, awaitingInvoice: 1 }));
    expect(html).toContain('Envie a nota fiscal'); expect(html).toContain('70.657.332/0001-29');
    expect(view(payout({ netCents: 10000, awaitingInvoice: 0 }))).not.toContain('Envie a nota fiscal');
  });
});

it('a prévia da aprovação mostra o líquido e diz o que falta para CNPJ', () => {
  const base = { grossCents: 10000, inssCents: 1100, irrfCents: 0, issCents: 0, otherCents: 0, netCents: 8900 };
  expect(plain(renderToStaticMarkup(<PayoutSummary preview={{ ...base, personType: 'PF' }} />))).toContain('R$ 89,00');
  expect(renderToStaticMarkup(<PayoutSummary preview={{ ...base, personType: 'PJ' }} />)).toContain('nota fiscal');
});

it('o RPA traz empresa, afiliado, valores e assinatura', () => {
  const html = plain(renderToStaticMarkup(<RpaDocument rpa={{ id: 'p1', period: '2026-11', paidAt: '2026-12-11T12:00:00.000Z', reference: 'E123', grossCents: 10000, inssCents: 1100, irrfCents: 0, issCents: 0, otherCents: 0, netCents: 8900,
    company: { name: "ABAKTE'S TECNOLOGIA LTDA", cnpj: '70.657.332/0001-29', city: 'Feira de Santana/BA' }, person: { name: 'Ana da Silva', document: '529.982.247-25', nit: '12056412545' } }} />));
  for (const text of ['70.657.332/0001-29', 'Ana da Silva', '529.982.247-25', '12056412545', '11/2026', 'R$ 100,00', 'R$ 11,00', 'R$ 89,00', 'Assinatura']) expect(html).toContain(text);
});

describe('tabelas de imposto', () => {
  it('só oferece confirmar a que ainda não foi confirmada, com as faixas à vista', () => {
    const open = plain(renderToStaticMarkup(<TaxTableCard table={irrf} onConfirm={() => {}} />));
    expect(open).toContain('27,5%'); expect(open).toContain('R$ 2.428,80'); expect(open).toContain('Confirmar tabela');
    expect(renderToStaticMarkup(<TaxTableCard table={{ ...irrf, confirmed: 1, confirmedAt: '2026-12-18T12:00:00.000Z' }} onConfirm={() => {}} />)).not.toContain('Confirmar tabela');
  });
  it('o formulário vai e volta sem mudar nenhum número', () => {
    expect(tableFromForm('IRRF', formFromTable(irrf))).toEqual(irrf.data);
    const inss: TaxTable = { ...irrf, kind: 'INSS', data: { rateBps: 1100, ceilingCents: 847555 } };
    expect(tableFromForm('INSS', formFromTable(inss))).toEqual(inss.data);
    expect(tableFromForm('INSS', { ...formFromTable(inss), ceiling: 'abc' })).toBeNull();
  });
  it('lê reais digitados do jeito brasileiro', () => {
    expect([cents('8.475,55'), cents('100'), cents('0,1'), cents('89.5'), cents(''), cents('-1'), cents('1,234')]).toEqual([847555, 10000, 10, 8950, null, null, null]);
    expect(reais(847555)).toBe('8475,55');
  });
});

it('as rotas novas passam no site, as ações têm nome e o menu leva às tabelas', () => {
  for (const path of [['tax-tables'], ['payouts', 'p1', 'rpa']]) expect(platformAdminPathAllowed('GET', path)).toBe(true);
  for (const path of [['tax-tables'], ['tax-tables', 't1', 'confirm'], ['payouts', 'p1', 'invoice'], ['affiliates', 'a1', 'payout-preview']]) expect(platformAdminPathAllowed('POST', path)).toBe(true);
  for (const path of [['tax-tables', 't1', 'delete'], ['payouts', 'p1', 'rpa']]) expect(platformAdminPathAllowed('POST', path)).toBe(false);
  for (const action of ['payout_taxes', 'payout_invoice_registered', 'tax_table_created', 'tax_table_confirmed']) expect(auditActionLabel('payout', action)).not.toBe(action);
  expect(JSON.stringify(ADMIN_GROUPS)).toContain('/admin/tax-tables');
});

it('na ficha do afiliado, nenhum bloco repete a chave do outro', async () => {
  // Chave repetida fazia o bloco Promoção do afiliado anterior continuar na tela ao abrir outro.
  const { readFileSync } = await import('node:fs');
  const page = readFileSync('src/app/admin/(panel)/affiliates/page.tsx', 'utf8');
  const keys = [...page.matchAll(/<(?:Affiliate\w+|PayoutApproval) key=\{(`[^`]*`|[^}]+)\}/g)].map(match => match[1]);
  expect(keys.length).toBe(5);
  expect(new Set(keys).size).toBe(keys.length);
});

it('o histórico da ficha recarrega quando o saldo muda', async () => {
  const { readFileSync } = await import('node:fs');
  expect(readFileSync('src/app/admin/(panel)/affiliates/page.tsx', 'utf8')).toContain('<AffiliateLedger key={`ledger-${detail.id}-${detail.balanceCents}`}');
});

it('convite da lista e afiliado definido aparecem em português na auditoria', async () => {
  const { auditActionLabel } = await import('@/lib/platform-admin-lists');
  expect(auditActionLabel('support', 'waitlist.invite_created')).toBe('Gerou convite da lista de espera');
  expect(auditActionLabel('restaurant', 'restaurant.affiliate_set')).toBe('Definiu o afiliado do restaurante');
  expect(auditActionLabel('payout', 'payout_transfer_requested')).toBe('Enviou o Pix do repasse');
  for (const code of ['payout_reference_replaced', 'service_invoice_issued', 'service_invoice_canceled']) expect(auditActionLabel('', code), code).not.toBe(code);
});
