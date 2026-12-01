// Cadastro do site: CNPJ, endereço e senha conferidos antes de enviar, com mensagem por campo (F3-T6; só CNPJ e endereço desde 01/12/2026).
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const SAAS_COPY = '../CARDAPIO-ANFC/Anfc-Cardapios/frontend/src/lib/cpf-cnpj.ts';

describe('validação no formulário de cadastro', () => {
  it.skipIf(!existsSync(SAAS_COPY))('a regra é cópia idêntica da do sistema', () => {
    const normalize = (text: string) => text.replace(/\r\n/g, '\n');
    expect(normalize(readFileSync('src/lib/cpf-cnpj.ts', 'utf8'))).toBe(normalize(readFileSync(SAAS_COPY, 'utf8')));
  });
  it('confere antes de enviar e mostra o erro embaixo do campo, inclusive o que o servidor apontar', () => {
    const form = readFileSync('src/app/cadastro/RegistrationForm.tsx', 'utf8');
    expect(form).toContain('cnpjProblem(');
    expect(form).toContain('addressProblem(address)');
    expect(form).toContain("String(result.field||'').startsWith('address.')");
    expect(form).toContain('CNPJ do restaurante');
    expect(form).not.toContain('CPF ou CNPJ');
    expect(form).toContain('passwordProblem(');
    expect(form).toContain('normalizeCpfCnpj(');
    expect(form).toContain("result.field==='cpfCnpj'||result.field==='password'");
    expect(form).toContain("lookupPath('cnpj',value)");
    expect(form).toContain("lookupPath('cep',value)");
    expect(form).toContain('fieldErrors.cpfCnpj&&');
    expect(form).toContain('fieldErrors.password&&');
    expect(form).not.toContain('maxLength={72}');
    expect(form).not.toContain('pattern="[0-9./ -]{11,18}"');
  });
});
