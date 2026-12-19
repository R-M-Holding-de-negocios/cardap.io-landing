// Veio de Anfc-Cardapios/frontend/test (tarefa F2-T3): a tela do afiliado existe só aqui.
// A expectativa foi atualizada para o ciclo mensal da F3-T31 (02/12/2026): o texto de "7 dias de
// conferência" saiu do produto, e o teste que chegou do SaaS ainda cobrava aquela regra.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import PayoutEligibilityNotice from '@/components/partner/PayoutEligibilityNotice';

it('mostra a contagem de restaurantes e explica o fechamento mensal', () => {
  const html = renderToStaticMarkup(<PayoutEligibilityNotice qualifiedRestaurantCount={1} minimumRestaurantCount={2} />);
  expect(html).toContain('1 de 2');
  expect(html).toContain('dia 10 do mês seguinte');
  expect(html).toContain('aguardam');
  expect(html).not.toContain('7 dias');
});

it('mostra o que está fechando e o que há para descontar', () => {
  const html = renderToStaticMarkup(
    <PayoutEligibilityNotice qualifiedRestaurantCount={3} minimumRestaurantCount={2} pendingCycleCents={4500} pendingDeductionCents={1200} nextPayoutAt="2026-12-10" />,
  );
  expect(html).toContain('45,00');
  expect(html).toContain('12,00');
  expect(html).toContain('10/12/2026');
});

it('LANC-T2: com espera máxima, explica quando o saldo sai sem a segunda indicação', () => {
  const html = (days?: number | null) => renderToStaticMarkup(<PayoutEligibilityNotice qualifiedRestaurantCount={1} minimumRestaurantCount={2} payoutUnlock={null} maxWaitDays={days} />).replace(/<!-- -->/g, '');
  expect(html(90)).toContain('90 dias depois da primeira comissão válida');
  expect(html(null)).toBe(html()); expect(html()).not.toContain('90 dias');
});
