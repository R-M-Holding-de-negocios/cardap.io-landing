import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { AffiliateLedgerView } from '@/components/partner/AffiliateLedger';

it('shows commission reversals and manual payout history without exposing Pix data', () => {
  const html = renderToStaticMarkup(<AffiliateLedgerView
    commissions={[
      { id: 'c1', restaurantName: 'Sabor da Vila', paymentId: 'pay-123', kind: 'earned', amountCents: 2500, createdAt: '2026-11-19T12:00:00Z' },
      { id: 'c2', restaurantName: 'Sabor da Vila', paymentId: 'pay-123', kind: 'reversed', amountCents: -2500, createdAt: '2026-11-20T12:00:00Z' },
    ]}
    payouts={[
      { id: 'p1', amountCents: 1000, period: '2026-11', status: 'paid', approvedAt: '2026-11-19T12:00:00Z', paidAt: '2026-11-20T12:00:00Z', canceledAt: null, reference: 'Pix 123' },
      { id: 'p2', amountCents: 500, period: '2026-11', status: 'canceled', approvedAt: '2026-11-19T12:00:00Z', paidAt: null, canceledAt: '2026-11-20T12:00:00Z', reference: null },
    ]}
  />);
  expect(html).toContain('Histórico de comissões');
  expect(html).toContain('Estorno');
  expect(html).toContain('Sabor da Vila');
  expect(html).toContain('Histórico de repasses');
  expect(html).toContain('Pago');
  expect(html).toContain('Cancelado');
  expect(html).toContain('Pix 123');
  expect(html).not.toContain('Chave Pix');
});
