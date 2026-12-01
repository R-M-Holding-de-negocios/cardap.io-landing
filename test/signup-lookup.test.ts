// Cadastro com CNPJ e CEP pela BrasilAPI (spec Anfc-Cardapios/docs/superpowers/specs/2026-12-01-cep-cnpj-design.md).
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { companyAddress, companyNotice, companyPayload, lookup, lookupPath, titleCase, type CompanyResult } from '../src/lib/signup-lookup';
import { GET } from '../src/app/api/auth/register/lookup/[kind]/[value]/route';

const COMPANY: CompanyResult = { cnpj: '11222333000181', legalName: 'CANTINA DA ANA LTDA', tradeName: 'CANTINA DA ANA', status: 'ATIVA', active: true, address: { cep: '44001000', street: 'RUA DAS FLORES', number: '120', complement: 'LOJA 2', district: 'CENTRO', city: 'FEIRA DE SANTANA', state: 'BA' } };

describe('consulta no cadastro', () => {
  it('só consulta com CEP de 8 números ou CNPJ válido', () => {
    expect(lookupPath('cep', '44001-000')).toBe('/api/auth/register/lookup/cep/44001000');
    expect(lookupPath('cep', '4400')).toBeNull();
    expect(lookupPath('cnpj', '11.222.333/0001-81')).toBe('/api/auth/register/lookup/cnpj/11222333000181');
    expect(lookupPath('cnpj', '11.222.333/0001-82')).toBeNull();
    expect(lookupPath('cnpj', '529.982.247-25')).toBeNull();
  });
  it('resposta, erro da API e falha de rede viram resultado; nunca exceção', async () => {
    const ok = vi.fn(async () => Response.json({ success: true, data: COMPANY }));
    expect(await lookup('/x', undefined, ok as unknown as typeof fetch)).toEqual({ ok: true, data: COMPANY });
    const missing = vi.fn(async () => Response.json({ success: false, error: { code: 'CNPJ_NOT_FOUND', message: 'Não encontramos.' } }, { status: 404 }));
    expect(await lookup('/x', undefined, missing as unknown as typeof fetch)).toEqual({ ok: false, code: 'CNPJ_NOT_FOUND', message: 'Não encontramos.' });
    const down = vi.fn(async () => { throw new TypeError('rede'); });
    expect(await lookup('/x', undefined, down as unknown as typeof fetch)).toMatchObject({ ok: false, code: 'LOOKUP_UNAVAILABLE' });
  });
  it('nomes da Receita em caixa normal; situação diferente de ativa só avisa', () => {
    expect(titleCase('CANTINA DA ANA LTDA')).toBe('Cantina da Ana Ltda');
    expect(companyNotice({ ok: true, data: COMPANY })).toEqual({ tone: 'ok', text: 'Cantina da Ana Ltda · ATIVA na Receita Federal' });
    expect(companyNotice({ ok: true, data: { ...COMPANY, status: 'BAIXADA', active: false } })).toEqual({ tone: 'warn', text: 'Na Receita Federal este CNPJ aparece como BAIXADA. Você pode continuar, mas confira o número.' });
    expect(companyNotice({ ok: false, code: 'LOOKUP_UNAVAILABLE', message: 'Não foi possível buscar agora. Preencha à mão.' }).tone).toBe('warn');
    expect(companyAddress(COMPANY.address)).toEqual({ cep: '44001000', street: 'Rua das Flores', number: '120', complement: 'Loja 2', district: 'Centro', city: 'Feira de Santana', state: 'BA' });
  });
  it('empresa só vai no cadastro se for do CNPJ digitado', () => {
    expect(companyPayload(COMPANY, '11.222.333/0001-81')).toEqual({ legalName: 'Cantina da Ana Ltda', tradeName: 'Cantina da Ana' });
    expect(companyPayload(COMPANY, '12.ABC.345/01DE-35')).toBeUndefined();
    expect(companyPayload(null, '11222333000181')).toBeUndefined();
  });
});

describe('rota do site', () => {
  it('recusa tipo ou valor fora do formato sem chamar a API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    for (const [kind, value] of [['cpf', '52998224725'], ['cep', '4400'], ['cnpj', '../platform-admin'], ['cep', '44001000x']]) {
      const response = await GET(new Request('https://mycardap.io/x'), { params: Promise.resolve({ kind, value }) });
      expect(response.status, `${kind}/${value}`).toBe(404);
    }
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});

const SAAS = '../CARDAPIO-ANFC/Anfc-Cardapios/frontend/src/lib/address.ts';
describe('regra de endereço', () => {
  it.skipIf(!existsSync(SAAS))('é cópia idêntica da do sistema', () => {
    const normalize = (text: string) => text.replace(/\r\n/g, '\n');
    expect(normalize(readFileSync('src/lib/address.ts', 'utf8'))).toBe(normalize(readFileSync(SAAS, 'utf8')));
  });
});
