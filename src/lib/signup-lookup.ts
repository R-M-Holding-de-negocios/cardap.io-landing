// Cadastro: CNPJ e CEP preenchem os campos pela BrasilAPI, através da nossa API.
// Spec: Anfc-Cardapios/docs/superpowers/specs/2026-12-01-cep-cnpj-design.md (seção 3).
// Falhou a busca, a pessoa preenche à mão: nada aqui impede o cadastro.
import { cepDigits, type Address } from './address';
import { normalizeCpfCnpj, validCnpj } from './cpf-cnpj';

export type CepResult = { cep: string; street: string; district: string; city: string; state: string };
export type CompanyResult = { cnpj: string; legalName: string; tradeName: string; status: string; active: boolean; address: Address };
type Failure = { code?: string; message?: string };
export type Lookup<T> = { ok: true; data: T } | { ok: false; code: string; message: string };

/** Caminho da consulta no próprio site, ou null se o valor ainda não está completo. */
export function lookupPath(kind: 'cep' | 'cnpj', value: string): string | null {
  if (kind === 'cep') { const cep = cepDigits(value); return cep.length === 8 ? `/api/auth/register/lookup/cep/${cep}` : null; }
  const cnpj = validCnpj(value);
  return cnpj && /^\d{14}$/.test(cnpj) ? `/api/auth/register/lookup/cnpj/${cnpj}` : null;
}

export async function lookup<T>(path: string, signal?: AbortSignal, fetcher: typeof fetch = fetch): Promise<Lookup<T>> {
  try {
    const response = await fetcher(path, { signal, cache: 'no-store', credentials: 'same-origin' });
    const body = await response.json().catch(() => null) as { success?: boolean; data?: T; error?: Failure } | null;
    if (response.ok && body?.success && body.data) return { ok: true, data: body.data };
    return { ok: false, code: body?.error?.code || 'LOOKUP_UNAVAILABLE', message: body?.error?.message || 'Não foi possível buscar agora. Preencha à mão.' };
  } catch { return { ok: false, code: 'LOOKUP_UNAVAILABLE', message: 'Não foi possível buscar agora. Preencha à mão.' }; }
}

const SMALL = new Set(['a', 'as', 'o', 'os', 'e', 'da', 'das', 'de', 'do', 'dos', 'na', 'no', 'em']);
/** "CANTINA DA ANA LTDA" → "Cantina da Ana Ltda" (a Receita devolve tudo em maiúsculas). */
export function titleCase(value: string): string {
  return value.toLowerCase().split(/\s+/).filter(Boolean)
    .map((word, i) => i > 0 && SMALL.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

export type CompanyNotice = { tone: 'ok' | 'warn'; text: string };
/** Linha mostrada embaixo do CNPJ. Situação diferente de ATIVA só avisa (decisão do João de 01/12/2026). */
export function companyNotice(result: Lookup<CompanyResult>): CompanyNotice {
  if (result.ok) {
    const name = titleCase(result.data.legalName || result.data.tradeName);
    return result.data.active
      ? { tone: 'ok', text: `${name} · ATIVA na Receita Federal` }
      : { tone: 'warn', text: `Na Receita Federal este CNPJ aparece como ${result.data.status || 'SEM SITUAÇÃO'}. Você pode continuar, mas confira o número.` };
  }
  return { tone: 'warn', text: result.message };
}

/** Endereço da Receita convertido para o formulário (nomes em caixa normal; UF e CEP como vêm). */
export function companyAddress(address: Address): Address {
  return { cep: cepDigits(address.cep), street: titleCase(address.street), number: address.number, complement: titleCase(address.complement), district: titleCase(address.district), city: titleCase(address.city), state: address.state.toUpperCase() };
}

/** Dados da empresa enviados no cadastro: só os nomes. */
export const companyPayload = (data: CompanyResult | null, typed: string) =>
  data && data.cnpj === normalizeCpfCnpj(typed) ? { legalName: titleCase(data.legalName), tradeName: titleCase(data.tradeName) } : undefined;
