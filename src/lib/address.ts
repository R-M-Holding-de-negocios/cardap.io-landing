// Endereço com CEP (spec docs/superpowers/specs/2026-12-01-cep-cnpj-design.md, seções 3 a 5).
// Usado pelo servidor (cadastro e loja) e pelas telas. A landing tem uma cópia idêntica:
// mudou aqui, mude lá (LANDING/src/lib/address.ts).

export type Address = { cep: string; street: string; number: string; complement: string; district: string; city: string; state: string };
export type AddressField = keyof Address;
export const ADDRESS_FIELDS: AddressField[] = ['cep', 'street', 'number', 'complement', 'district', 'city', 'state'];

export const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
const MAX: Record<AddressField, number> = { cep: 9, street: 120, number: 20, complement: 80, district: 80, city: 80, state: 2 };

export const cepDigits = (value: string) => value.replace(/\D/g, '').slice(0, 8);
/** 44001000 → 44001-000 (incompleto fica como está). */
export const formatCep = (value: string) => { const d = cepDigits(value); return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; };

/** Tira espaços sobrando; CEP só com números; UF em maiúsculas. */
export function normalizeAddress(input: Partial<Record<AddressField, unknown>>): Address {
  const text = (key: AddressField) => typeof input[key] === 'string' ? (input[key] as string).trim().replace(/\s+/g, ' ') : '';
  return { cep: cepDigits(text('cep')), street: text('street'), number: text('number'), complement: text('complement'), district: text('district'), city: text('city'), state: text('state').toUpperCase() };
}

/** Primeiro problema do endereço do restaurante (campo e mensagem), ou null. Só o complemento é opcional. */
export function addressProblem(input: Partial<Record<AddressField, unknown>>): { field: AddressField; error: string } | null {
  for (const key of ADDRESS_FIELDS) if (input[key] !== undefined && typeof input[key] !== 'string') return { field: key, error: 'Endereço inválido.' };
  for (const key of ADDRESS_FIELDS) if (typeof input[key] === 'string' && (input[key] as string).trim().length > MAX[key]) return { field: key, error: 'Texto longo demais.' };
  const a = normalizeAddress(input);
  if (a.cep.length !== 8) return { field: 'cep', error: 'O CEP tem 8 números, como 44001-000.' };
  if (!a.street) return { field: 'street', error: 'Informe a rua.' };
  if (!a.number) return { field: 'number', error: 'Informe o número (ou "S/N").' };
  if (!a.district) return { field: 'district', error: 'Informe o bairro.' };
  if (!a.city) return { field: 'city', error: 'Informe a cidade.' };
  if (!UFS.includes(a.state)) return { field: 'state', error: 'Escolha o estado (UF).' };
  return null;
}

/** "Rua das Flores, 120 - Loja 2 · Centro · Feira de Santana/BA · 44001-000" */
export function addressLine(a: Address) {
  const first = [a.street, a.number].filter(Boolean).join(', ') + (a.complement ? ` - ${a.complement}` : '');
  return [first, a.district, a.city && a.state ? `${a.city}/${a.state}` : a.city, a.cep ? formatCep(a.cep) : ''].filter(Boolean).join(' · ');
}

/** Compara nomes de bairro sem acento, maiúsculas e espaços sobrando (zona da loja × bairro do CEP). */
export const sameName = (a: string, b: string) => {
  const plain = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  return !!plain(a) && plain(a) === plain(b);
};
