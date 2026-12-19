// F3-T31 parte 1 do repositório Anfc-Cardapios: a comissão do afiliado fecha por mês e sai no dia 10.
// Spec: Anfc-Cardapios/docs/superpowers/specs/2026-12-02-repasse-mensal-afiliado-design.md.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');

describe('fechamento mensal da comissão do afiliado', () => {
  it('a página /parceiros explica o ciclo mensal e não fala mais em conferência de 7 dias', () => {
    const page = read('src/components/public/PartnerProgram.tsx');
    expect(page).toContain('dia 10');
    expect(page).not.toContain('7 dias de conferência');
    expect(page).not.toContain('após 7 dias de conferência');
    // Cancelar sem devolução não anula comissão (decisão de 18/12/2026).
    expect(page).toContain('Se o restaurante cancelar, as comissões já ganhas continuam suas');
  });

  it('o aviso de liberação mostra o próximo dia 10, o valor a receber e o que há a descontar', () => {
    const notice = read('src/components/partner/PayoutEligibilityNotice.tsx');
    expect(notice).toContain('pendingCycleCents');
    expect(notice).toContain('pendingDeductionCents');
    expect(notice).toContain('nextPayoutAt');
    expect(notice).toContain('a descontar');
    expect(notice).toContain('dia 10');
    expect(notice).not.toContain('conferência por 7 dias');
  });

  it('o portal do afiliado e a ficha do admin recebem os números novos do servidor', () => {
    for (const path of ['src/app/partner/login/page.tsx', 'src/app/admin/(panel)/affiliates/page.tsx']) {
      const page = read(path);
      expect(page, path).toContain('pendingCycleCents');
      expect(page, path).toContain('pendingDeductionCents');
      expect(page, path).toContain('nextPayoutAt');
    }
  });

  it('a fila de repasses do admin diz que a liberação é mensal', () => {
    const payouts = read('src/app/admin/(panel)/payouts/page.tsx');
    expect(payouts).toContain('dia 10');
    expect(payouts).not.toContain('A liberação ocorre após 7 dias');
  });
});
