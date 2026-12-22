// Veio de Anfc-Cardapios/frontend/test (tarefa F2-T3): a página /parceiros existe só aqui.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import ParceirosPage from '@/components/public/PartnerProgram';

vi.mock('@/components/public/Navbar', () => ({ default: () => null }));
vi.mock('@/components/public/Footer', () => ({ default: () => null }));

it('fala de comissão registrada sem prometer repasse automático', () => {
  const html = renderToStaticMarkup(<ParceirosPage />);
  // O que esta página não pode prometer (era o ponto do teste no SaaS e continua sendo).
  for (const promessa of ['Repasse pontual e automático', 'Perpétuo', 'renda passiva', 'sem burocracia']) expect(html).not.toContain(promessa);
  // O que ela tem de dizer, com as regras de hoje: 20%, dois restaurantes e o ciclo mensal da
  // F3-T31 (02/12/2026), que substituiu a conferência de 7 dias.
  expect(html).toContain('comissões registradas');
  expect(html).toContain('20%');
  expect(html).toContain('dois restaurantes');
  // Termos 0.9: dois restaurantes só no primeiro repasse, com espera máxima de 90 dias.
  expect(html).toContain('90 dias');
  expect(html).not.toContain('O repasse exige dois restaurantes');
  expect(html).toContain('dia 10 do mês seguinte');
  // Cancelar sem devolução não anula comissão (decisão de 18/12/2026).
  expect(html).toContain('Se o restaurante cancelar, as comissões já ganhas continuam suas');
  expect(html).not.toContain('validação operacional');
});

// Regras da contadora (18/12/2026): a comissão é 20% do líquido, e o repasse tem retenções. A tarifa
// do Asaas varia com a forma de pagamento, então a simulação mostra o teto ("até") em vez de inventar uma taxa.
it('a simulação mostra o máximo e avisa das tarifas e das retenções', () => {
  const html = renderToStaticMarkup(<ParceirosPage />);
  expect(html).toContain('Comissão mensal de até');
  expect(html).toContain('Em 12 meses, até');
  expect(html).toContain('INSS e Imposto de Renda');
  expect(html).toContain('nota fiscal');
});
