// F3-T30 do repositório Anfc-Cardapios: candidatura de afiliado com CPF ou CNPJ.
// Spec: Anfc-Cardapios/docs/superpowers/specs/2026-12-02-afiliado-cpf-cnpj-design.md, regras 4 e 5.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('candidatura de afiliado com CPF ou CNPJ', () => {
  const page = readFileSync('src/components/public/PartnerProgram.tsx', 'utf8');
  it('tem o campo obrigatório e manda o documento', () => {
    expect(page).toContain('CPF ou CNPJ');
    expect(page).toContain('name="document"');
    expect(page).toContain('document: formDocument');
    // Erro do campo vem do servidor ou da conferência no navegador.
    expect(page).toContain("data.field === 'document'");
    expect(page).toContain('cpfCnpjProblem(formDocument)');
  });
  it('a ficha do afiliado no admin mostra o documento e a marca de mesma empresa', () => {
    const detail = readFileSync('src/app/admin/(panel)/affiliates/page.tsx', 'utf8');
    expect(detail).toContain('CPF ou CNPJ');
    expect(readFileSync('src/components/platform-admin/ReferralRiskNotice.tsx', 'utf8')).toContain('same_document');
  });
});
