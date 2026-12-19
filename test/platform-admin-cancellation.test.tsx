// F3-T27: cancelamento pelo dono na ficha do restaurante e devolução parada na fila de atenção.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import RestaurantBilling, { cancellationLines, type BillingContract } from '../src/components/platform-admin/RestaurantBilling';
import { ATTENTION_LABELS, isAttentionCode } from '../src/lib/platform-admin-attention';

const contract = (cancellation: BillingContract['cancellation']): BillingContract => ({
  id: 'c1', planId: 'basic_v1', amountCents: 5900, paymentMethod: 'PIX', status: 'canceled', createdAt: '2026-12-01T12:00:00.000Z', updatedAt: '2026-12-02T12:00:00.000Z',
  hasCustomer: true, hasPayment: true, hasSubscription: true, invoiceUrl: null, lastErrorCode: null, lastErrorAt: null, providerCustomerId: 'cus_1', providerPaymentId: 'pay_1', providerSubscriptionId: 'sub_1', cancellation,
});
const base = { requestedAt: '2026-12-02T12:00:00.000Z', accessUntil: '2026-12-08T12:00:00.000Z', accessEndedAt: null, refundLastError: null, subscriptionRemoved: 1 };

describe('cancelamento na ficha do restaurante', () => {
  it('com devolução feita, sem devolução e com devolução parada', () => {
    expect(cancellationLines({ ...base, refundCents: 5900, refundStatus: 'done' })[2]).toMatch(/^Devolução de R\$\s59,00: feita\.$/);
    expect(cancellationLines({ ...base, refundCents: null, refundStatus: null })[2]).toBe('Sem devolução: nada tinha sido pago, o dono só quis cancelar ou já tinham passado os 7 dias.');
    const stuck = renderToStaticMarkup(<RestaurantBilling events={[]} contracts={[contract({ ...base, refundCents: 5900, refundStatus: 'failed', refundLastError: 'asaas_http_400:invalid_action', subscriptionRemoved: 0 })]} />);
    for (const text of ['Cancelada pelo dono em', 'Acesso até', 'não saiu; o sistema tenta de novo a cada 30 minutos', 'asaas_http_400:invalid_action', 'A assinatura ainda não foi removida no Asaas']) expect(stuck).toContain(text);
    expect(stuck).toContain('border-red-300');
    expect(renderToStaticMarkup(<RestaurantBilling events={[]} contracts={[contract(null)]} />)).not.toContain('Cancelada pelo dono');
  });
  it('a fila de atenção e o filtro de restaurantes conhecem a devolução parada', () => {
    expect(isAttentionCode('refund_stuck')).toBe(true);
    expect(ATTENTION_LABELS.refund_stuck.label).toBe('Devolução parada');
    expect(readFileSync('src/app/admin/(panel)/restaurants/page.tsx', 'utf8')).toContain('value="refund_stuck"');
  });
});
