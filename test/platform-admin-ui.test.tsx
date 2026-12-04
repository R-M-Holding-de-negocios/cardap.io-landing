// Veio de Anfc-Cardapios/frontend/test (tarefa F2-T3): o admin da plataforma existe só aqui.
// Atualizado para as telas de hoje: a F3-T32 (01/12/2026) reorganizou as colunas e pôs as datas
// em português. A parte de rotas permitidas que vinha no teste do SaaS saiu, porque
// test/platform-admin-paths.test.ts já cobre isso aqui, com mais casos.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import AdminShell from '@/components/platform-admin/AdminShell';
import RestaurantTable from '@/components/platform-admin/RestaurantTable';

it('mostra a navegação do admin', () => {
  const shell = renderToStaticMarkup(<AdminShell email="admin@example.com"><p>Conteúdo</p></AdminShell>);
  for (const label of ['Visão geral', 'Restaurantes', 'Afiliados', 'Repasses', 'Atendimento', 'Auditoria', 'Conteúdo']) expect(shell).toContain(label);
});

it('mostra o restaurante, a situação e a ação de suspender', () => {
  const html = renderToStaticMarkup(
    <RestaurantTable
      onAction={() => undefined}
      items={[{
        id: 'rest-1', name: 'Café Central', subscriptionStatus: 'active', subscriptionPlan: 'pro', accessStatus: 'active',
        affiliate: null, userCount: 2, supportCount: 1, createdAt: '2026-11-19T00:00:00.000Z',
        ownerName: 'Dona Ana', ownerEmail: 'ana@example.com',
      }]}
    />,
  );
  expect(html).toContain('Café Central');
  expect(html).toContain('Dona Ana');
  expect(html).toContain('Suspender acesso');
  // Colunas de hoje, em português (F3-T32).
  for (const coluna of ['Restaurante', 'Responsável', 'Cadastro', 'Assinatura', 'Plano', 'Acesso']) expect(html).toContain(coluna);
});
