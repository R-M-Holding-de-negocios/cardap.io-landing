// F3-T35: trocas de plano na ficha do restaurante (só leitura).
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import RestaurantBilling, { planChangeLine, type PlanChange } from '../src/components/platform-admin/RestaurantBilling';
import { platformAdminPathAllowed } from '../src/lib/platform-admin-paths';

const change = (patch: Partial<PlanChange> = {}): PlanChange => ({
  id: 't1', direction: 'up', fromPlan: 'basic_v1', toPlan: 'pro_v2', status: 'applied', differenceCents: 4500, requestedAt: '2026-12-10T15:00:00.000Z',
  appliedAt: '2026-12-10T15:05:00.000Z', effectiveAt: null, providerPaymentId: 'pay_1', cancelReason: null, refundedAt: null, ...patch,
});

describe('trocas de plano na ficha do restaurante', () => {
  it('cada troca mostra de qual plano para qual, o valor e a situação', () => {
    expect(planChangeLine(change())).toMatch(/^Subiu de Básico para Pro · R\$\s45,00 · aplicada$/);
    expect(planChangeLine(change({ direction: 'down', fromPlan: 'pro_v2', toPlan: 'essential_v2', status: 'scheduled', differenceCents: 0, effectiveAt: '2027-01-01T03:00:00.000Z' }))).toBe('Descida de Pro para Essencial · sem cobrança · agendada para 01/01/2027');
    expect(planChangeLine(change({ status: 'expired' }))).toMatch(/vencida/);
    expect(planChangeLine(change({ status: 'applied', refundedAt: '2026-12-11T10:00:00.000Z' }))).toContain('devolvida');
  });
  it('a lista aparece na ficha, com a data, e some quando não há troca', () => {
    const html = renderToStaticMarkup(<RestaurantBilling contracts={[]} events={[]} planChanges={[change(), change({ id: 't2', status: 'awaiting_payment', appliedAt: null })]} />);
    expect(html).toContain('Trocas de plano');
    expect(html).toContain('Subiu de Básico para Pro');
    expect(html).toContain('pay_1');
    expect(html).toContain('aguardando pagamento');
    expect(renderToStaticMarkup(<RestaurantBilling contracts={[]} events={[]} planChanges={[]} />)).toContain('Nenhuma troca de plano');
    expect(renderToStaticMarkup(<RestaurantBilling contracts={[]} events={[]} />)).not.toContain('Trocas de plano');
  });
  it('o proxy do painel só repassa a leitura, e a ficha pede a lista', () => {
    expect(platformAdminPathAllowed('GET', ['restaurants', 'r1', 'plan-changes'])).toBe(true);
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) expect(platformAdminPathAllowed(method, ['restaurants', 'r1', 'plan-changes']), method).toBe(false);
    expect(readFileSync('src/components/platform-admin/RestaurantDetail.tsx', 'utf8')).toContain('/plan-changes?limit=20');
  });
});
