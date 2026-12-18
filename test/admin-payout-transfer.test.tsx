// F3-T31 parte 2: botão "Enviar Pix" na tela de repasses do admin.
// Spec no repositório do SaaS: docs/superpowers/specs/2026-12-02-repasse-pix-botao-design.md.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PayoutTable, { type PayoutRow } from '@/components/platform-admin/PayoutTable';

const row = (extra: Partial<PayoutRow> = {}): PayoutRow => ({
  id: 'payout-1', affiliateId: 'af-1', email: 'parceira@example.com', amountCents: 10_000,
  period: '2026-11', status: 'approved', approvedAt: '2026-12-01T12:00:00.000Z',
  paidAt: null, canceledAt: null, reference: null, transferStatus: null, transferFailReason: null, ...extra,
});
const draw = (item: PayoutRow) =>
  renderToStaticMarkup(<PayoutTable items={[item]} onSelect={() => {}} onCancel={() => {}} onTransfer={() => {}} onCheck={() => {}} />);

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

  it('oferece conferir, e não reenviar, quando não se sabe se o Pix saiu', () => {
    for (const status of ['conflict', 'requesting']) {
      const html = draw(row({ transferStatus: status }));
      expect(html, status).not.toContain('Enviar Pix');
      expect(html, status).toContain('Conferir no Asaas');
    }
  });

  it('enquanto envia, diz que está enviando em vez de dar o erro por certo', () => {
    const html = draw(row({ transferStatus: 'requesting' }));
    expect(html).toContain('Enviando o Pix');
  });

  // 03/12: o motivo que o Asaas deu é gravado na linha, e sem isto na tela ninguém o lê.
  it('mostra o motivo que o Asaas deu, em vez do texto fixo do estado', () => {
    const html = draw(row({ transferStatus: 'failed', transferFailReason: 'Ocorreu um erro desconhecido' }));
    expect(html).toContain('Ocorreu um erro desconhecido');
    expect(html).not.toContain('A última tentativa falhou');
  });

  it('quando o Asaas ficou calado, não convida a reenviar na hora', () => {
    const html = draw(row({ transferStatus: 'requesting', transferFailReason: 'O Asaas não respondeu a tempo e não deu para conferir se o Pix saiu. Tente conferir mais tarde.' }));
    expect(html).toContain('não respondeu a tempo');
    expect(html).not.toContain('Recarregue em instantes');
    expect(html).toContain('Conferir no Asaas');
    expect(html).not.toContain('Enviar Pix');
  });

  // 03/12, decisão do João ("1a") depois do teste na homologação: foi registrando à mão um
  // repasse que já tinha Pix a caminho que o código do Pix de verdade sumiu da tela.
  it('não oferece registrar nem cancelar à mão enquanto o Pix está a caminho', () => {
    for (const status of ['requesting', 'pending', 'conflict']) {
      const html = draw(row({ transferStatus: status }));
      expect(html, status).not.toContain('Registrar Pix realizado');
      expect(html, status).not.toContain('Cancelar reserva');
    }
  });

  it('volta a oferecer o registro à mão quando não há Pix a caminho', () => {
    for (const status of [null, 'failed', 'canceled']) {
      const html = draw(row({ transferStatus: status }));
      expect(html, String(status)).toContain('Registrar Pix realizado');
      expect(html, String(status)).toContain('Cancelar reserva');
    }
  });

  it('não oferece conferir no que já está resolvido', () => {
    for (const status of ['pending', 'failed', 'canceled']) expect(draw(row({ transferStatus: status })), status).not.toContain('Conferir no Asaas');
  });

  it('a porta do admin deixa passar a conferência', async () => {
    const { platformAdminPathAllowed } = await import('@/lib/platform-admin-paths');
    expect(platformAdminPathAllowed('POST', ['payouts', 'repasse-1', 'transfer-check'])).toBe(true);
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
    expect(page).toContain("open(id,'transfer')");
    expect(page).toContain('aprovar o saque no aplicativo do Asaas');
    // Enquanto a aprovação for manual, nada na tela pode prometer Pix automático.
    expect(page).not.toContain('Pix automático');
  });
});
