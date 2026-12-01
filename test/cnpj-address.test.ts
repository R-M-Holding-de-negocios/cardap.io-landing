// Cadastro só com CNPJ e endereço com CEP (spec docs/superpowers/specs/2026-12-01-cep-cnpj-design.md).
// O mesmo arquivo e os mesmos casos existem na landing (Anfc-Cardapios/frontend/test/cnpj-address.test.ts).
import { describe, expect, it } from 'vitest';
import { cnpjProblem, validCnpj } from '../src/lib/cpf-cnpj';
import { addressLine, addressProblem, formatCep, normalizeAddress, sameName } from '../src/lib/address';

describe('CNPJ do restaurante', () => {
  it('aceita CNPJ, inclusive alfanumérico; recusa CPF com mensagem própria', () => {
    expect(validCnpj('11.222.333/0001-81')).toBe('11222333000181');
    expect(validCnpj('12.abc.345/01de-35')).toBe('12ABC34501DE35');
    expect(validCnpj('529.982.247-25')).toBeNull();
    expect(cnpjProblem('11222333000181')).toBeNull();
    expect(cnpjProblem('')).toBe('Informe o CNPJ do restaurante.');
    expect(cnpjProblem('529.982.247-25')).toBe('Informe o CNPJ do restaurante (14 números). O CPF não é aceito no cadastro.');
    expect(cnpjProblem('1122233300018')).toBe('O CNPJ tem 14 caracteres. Confira o número.');
    expect(cnpjProblem('11222333000182')).toBe('CNPJ inválido. Confira os caracteres.');
  });
});

describe('endereço', () => {
  const ok = { cep: '44001-000', street: 'Rua das Flores', number: '120', complement: '', district: 'Centro', city: 'Feira de Santana', state: 'ba' };
  it('normaliza e confere campo por campo; complemento é opcional', () => {
    expect(normalizeAddress({ ...ok, street: '  Rua  das Flores ' })).toEqual({ ...ok, cep: '44001000', state: 'BA' });
    expect(addressProblem(ok)).toBeNull();
    expect(addressProblem({ ...ok, cep: '4400' })).toEqual({ field: 'cep', error: 'O CEP tem 8 números, como 44001-000.' });
    expect(addressProblem({ ...ok, street: '' })?.field).toBe('street');
    expect(addressProblem({ ...ok, number: ' ' })?.field).toBe('number');
    expect(addressProblem({ ...ok, district: '' })?.field).toBe('district');
    expect(addressProblem({ ...ok, city: '' })?.field).toBe('city');
    expect(addressProblem({ ...ok, state: 'XX' })?.field).toBe('state');
    expect(addressProblem({ ...ok, street: 'x'.repeat(121) })).toEqual({ field: 'street', error: 'Texto longo demais.' });
    expect(addressProblem({ ...ok, number: 120 as unknown as string })?.field).toBe('number');
  });
  it('CEP formatado e endereço em uma linha', () => {
    expect(formatCep('44001000')).toBe('44001-000');
    expect(formatCep('440')).toBe('440');
    expect(addressLine(normalizeAddress({ ...ok, complement: 'Loja 2' }))).toBe('Rua das Flores, 120 - Loja 2 · Centro · Feira de Santana/BA · 44001-000');
  });
  it('bairro do CEP bate com a zona da loja sem acento nem maiúsculas', () => {
    expect(sameName('Jardim Cruzeiro', 'jardim  cruzeiro')).toBe(true);
    expect(sameName('São José', 'Sao Jose')).toBe(true);
    expect(sameName('Cruzeiro', 'Jardim Cruzeiro')).toBe(false);
    expect(sameName('', '')).toBe(false);
  });
});
