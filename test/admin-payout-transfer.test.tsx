// F3-T31 parte 2: botão "Enviar Pix" na tela de repasses do admin.
// Spec no repositório do SaaS: docs/superpowers/specs/2026-12-02-repasse-pix-botao-design.md.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PayoutTable, { type PayoutRow } from '@/components/platform-admin/PayoutTable';

const row = (extra: Partial<PayoutRow> = {}): PayoutRow => ({
  id: 'payout-1', affiliateId: 'af-1', email: 'parceira@example.com', amountCents: 10_000,
  period: '2026-11', status: 'approved', approvedAt: '2026-12-01T12:00:00.000Z',
  paidAt: null, canceledAt: null, reference: null, transferStatus: null, ...extra,
});
const draw = (item: PayoutRow) =>
  renderToStaticMarkup(<PayoutTable items={[item]} onSelect={() => {}} onCancel={() => {}} onTransfer={() => {}} />);

describe('envio do repasse por Pix na tela do admin', () => {
  it('oferece enviar o Pix enquanto não houver transferência', () => {
    expect(draw(row())).toContain('Enviar Pix');
  });

  it('não oferece enviar de novo enquanto o Asaas não conclui, e diz o que falta', () => {
    const html = draw(row({ transferStatus: 'pending' }));
    expect(html).not.toContain('Enviar Pix');
    // O administrador precisa saber que o dinheiro ainda não chegou ao afiliado.
    expect(html).toContain('Falta aprovar no aplicativo do Asaas');
  });

  it('pede conferência quando a tentativa ficou em conflito ou sem resposta', () => {
    for (const status of ['conflict', 'requesting']) {
      const html = draw(row({ transferStatus: status }));
      expect(html, status).not.toContain('Enviar Pix');
      expect(html, status).toContain('Confira no Asaas');
    }
  });

  it('deixa tentar de novo depois de falha ou cancelamento', () => {
    for (const status of ['failed', 'canceled']) expect(draw(row({ transferStatus: status })), status).toContain('Enviar Pix');
  });

  it('não oferece envio em repasse já pago nem cancelado', () => {
    expect(draw(row({ status: 'paid', paidAt: '2026-12-02T12:00:00.000Z', reference: 'E1954055', transferStatus: 'done' }))).not.toContain('Enviar Pix');
    expect(draw(row({ status: 'canceled', canceledAt: '2026-12-02T12:00:00.000Z' }))).not.toContain('Enviar Pix');
  });

  it('a página chama a rota de envio e explica que a aprovação ainda é no Asaas', () => {
    const page = readFileSync('src/app/admin/(panel)/payouts/page.tsx', 'utf8');
    expect(page).toContain("action:'transfer'");
    expect(page).toContain('aprovar o saque no aplicativo do Asaas');
    // Enquanto a aprovação for manual, nada na tela pode prometer Pix automático.
    expect(page).not.toContain('Pix automático');
  });
});
