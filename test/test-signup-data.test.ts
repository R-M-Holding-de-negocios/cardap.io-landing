// Botão "Preencher dados de teste" do cadastro (pedido do João em 27/11/2026): só fora da produção.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { randomSignupData, testFillEnabled } from '../src/lib/test-signup-data';
import { cnpjProblem } from '../src/lib/cpf-cnpj';
import { addressProblem } from '../src/lib/address';

describe('dados de teste do cadastro', () => {
  // Sem Vercel (F2-T4): o botão passa a depender de TEST_TOOLS, a mesma chave que o sistema usa
  // na homologação (frontend/src/lib/test-tools.ts).
  it('só aparece onde a configuração liga TEST_TOOLS e no desenvolvimento', () => {
    expect(testFillEnabled({ TEST_TOOLS: 'true', NODE_ENV: 'production' })).toBe(true);
    expect(testFillEnabled({ NODE_ENV: 'development' })).toBe(true);
    expect(testFillEnabled({ TEST_TOOLS: 'off', NODE_ENV: 'production' })).toBe(false);
    expect(testFillEnabled({ NODE_ENV: 'production' })).toBe(false);
    expect(testFillEnabled({})).toBe(false);
  });

  it('gera dados que o cadastro aceita, diferentes a cada vez', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const data = randomSignupData();
      expect(cnpjProblem(data.cpfCnpj)).toBeNull();
      expect(addressProblem(data.address)).toBeNull();
      expect(data.email).toMatch(/^teste-[a-z0-9]+@example\.com$/);
      expect(data.phone).toMatch(/^\(\d{2}\) 9\d{4}-\d{4}$/);
      expect(data.password.length).toBeGreaterThanOrEqual(12);
      expect(data.restaurantName.trim()).not.toBe('');
      expect(data.ownerName.trim()).not.toBe('');
      seen.add(data.cpfCnpj); seen.add(data.email);
    }
    expect(seen.size).toBeGreaterThan(390);
  });

  it('o formulário mostra o botão só quando liberado e mostra a senha gerada', () => {
    const form = fs.readFileSync(path.join(process.cwd(), 'src/app/cadastro/RegistrationForm.tsx'), 'utf-8');
    const page = fs.readFileSync(path.join(process.cwd(), 'src/app/cadastro/page.tsx'), 'utf-8');
    expect(page).toContain('testFillEnabled(process.env)');
    expect(form).toMatch(/testFill&&/);
    expect(form).toContain('Preencher dados de teste');
    expect(form).toContain('randomSignupData()');
    expect(form).toMatch(/Senha gerada/);
  });
});
