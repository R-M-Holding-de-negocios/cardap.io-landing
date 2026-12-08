// Veio de Anfc-Cardapios/frontend/test (tarefa F2-T3): a página /parceiros existe só aqui.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import ParceirosPage from '@/app/parceiros/page';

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
  expect(html).toContain('dia 10 do mês seguinte');
  // Os 7 dias que continuam na página são os do cancelamento (F3-T27), que é outra regra: o
  // cancelamento nesse prazo elimina a comissão daquele pagamento.
  expect(html).toContain('cancelamento nos primeiros 7 dias');
  expect(html).not.toContain('validação operacional');
});
