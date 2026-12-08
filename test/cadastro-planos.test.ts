// Os três planos se contratam no cadastro do site (decisão do João em 03/12/2026: o Pro deixou de
// ser "em breve"). A guarda equivalente vivia em Anfc-Cardapios/frontend/test/pro-contratavel.test.ts
// e veio para cá na tarefa F2-T3, quando o cadastro passou a existir só no site.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('o cadastro oferece Básico, Essencial e Pro, e nenhum fica em breve', () => {
  const form = readFileSync('src/app/cadastro/RegistrationForm.tsx', 'utf8');
  for (const plano of ["id:'basic'", "id:'essential'", "id:'pro'"]) expect(form).toContain(plano);
  expect(form).not.toContain('comingSoon:true');
  // O preço do Pro é a fonte de verdade do projeto principal (billing-plans.ts e billing.ts).
  expect(form).toContain('R$ 149');
});
