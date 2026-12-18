// 17/12/2026, pedido do João: o chamado do restaurante aparecia pouco no admin e faltava um gráfico
// do que dá problema. A lista de espera não conta como chamado aberto.
import React from 'react';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { AdminNav } from '@/components/platform-admin/AdminShell';
import AttentionQueue, { type AttentionData } from '@/components/platform-admin/AttentionQueue';
import SupportChart from '@/components/platform-admin/SupportChart';
import SupportTable from '@/components/platform-admin/SupportTable';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';

const counts = { charge_failed: 0, missing_subscription: 0, overdue: 0, stalled_signup: 0, price_not_restored: 0, refund_stuck: 0, open_tickets: 0, payouts_due: 0, payouts_awaiting_transfer: 0 };
const items = { charge_failed: [], missing_subscription: [], overdue: [], stalled_signup: [], price_not_restored: [], refund_stuck: [] };

it('o menu mostra quantos chamados estão abertos em Atendimento', () => {
  const html = renderToStaticMarkup(<AdminNav pathname="/admin" badges={{ '/admin/support': 3 }} />);
  expect(html).toContain('3 chamados abertos');
  expect(renderToStaticMarkup(<AdminNav pathname="/admin" badges={{ '/admin/support': 0 }} />)).not.toContain('chamados abertos');
  expect(renderToStaticMarkup(<AdminNav pathname="/admin" badges={{ '/admin/support': 1 }} />)).toContain('1 chamado aberto');
});

it('a visão geral separa a lista de espera dos chamados', () => {
  const data: AttentionData = { counts: { ...counts, open_tickets: 2, waitlist_open: 5 }, items };
  const html = renderToStaticMarkup(<AttentionQueue data={data} />);
  expect(html).toContain('Chamados abertos');
  expect(html).toContain('Contatos da lista de espera');
  expect(html).toContain('href="/admin/support?kind=waitlist"');
});

it('o gráfico mostra cada parte com o número de chamados, o maior primeiro', () => {
  const html = renderToStaticMarkup(<SupportChart data={{ days: 30, total: 6, areas: [{ area: 'PEDIDOS', count: 4 }, { area: 'NAO_INFORMADO', count: 2 }] }} />);
  expect(html).toContain('Pedidos das mesas');
  expect(html).toContain('Não informado');
  expect(html.indexOf('Pedidos das mesas')).toBeLessThan(html.indexOf('Não informado'));
  expect(html).toContain('últimos 30 dias');
  expect(html).toContain('>4<');
  expect(renderToStaticMarkup(<SupportChart data={{ days: 30, total: 0, areas: [] }} />)).toContain('Nenhum chamado de restaurante nos últimos 30 dias');
});

it('a tabela mostra em que parte foi o chamado', () => {
  const html = renderToStaticMarkup(<SupportTable items={[{ id: 'TKT-1', name: 'Dono', email: null, subject: 'TV parada', message: 'x', category: 'PROBLEMA', area: 'TV', createdAt: null, status: 'OPEN', source: 'restaurant', establishmentId: 'e', assignedTo: null }]} onSelect={() => {}} />);
  expect(html).toContain('Parte');
  expect(html).toMatch(/>TV</);
});

it('o Atendimento tem as abas de chamados e de lista de espera e busca o resumo', () => {
  const page = readFileSync('src/app/admin/(panel)/support/page.tsx', 'utf8');
  expect(page).toContain('Lista de espera');
  expect(page).toMatch(/listQuery\('support',\{[^}]*kind/);
  expect(page).toContain('/api/platform-admin/support/summary');
  expect(platformAdminPathAllowed('GET', ['support', 'summary'])).toBe(true);
});
