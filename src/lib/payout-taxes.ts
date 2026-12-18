// Prioridade 2, parte C: descontos do repasse e tabelas de imposto. O cálculo mora na API; aqui só se mostra.
export type PayoutTaxes = { personType?: string | null; inssCents?: number | null; irrfCents?: number | null; issCents?: number | null; otherCents?: number | null; netCents?: number | null; awaitingInvoice?: number };
export type InssData = { rateBps: number; ceilingCents: number };
export type IrrfData = { brackets: { upToCents: number | null; rateBps: number; deductCents: number }[]; simplifiedCents: number; reduction: { fullUpToCents: number; upToCents: number; baseCents: number; factorPpm: number } };
export type TaxTable = { id: string; kind: 'INSS' | 'IRRF'; validFrom: string; validTo: string | null; source: string; confirmed: number; confirmedAt: string | null; data: InssData | IrrfData };
export type TaxForm = Record<string, string>;

/** Para onde o afiliado com CNPJ emite a nota. */
export const INVOICE_TO = { name: "ABAKTE'S TECNOLOGIA LTDA", cnpj: '70.657.332/0001-29', city: 'Feira de Santana/BA' } as const;

export const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value / 100);
export const percent = (bps: number) => `${(bps / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;

/** Os descontos que existem no repasse, na ordem do recibo. */
export function deductions(item: PayoutTaxes): [string, number][] {
  return ([['INSS', item.inssCents], ['Imposto de Renda', item.irrfCents], ['ISS', item.issCents], ['Outras retenções', item.otherCents]] as [string, number | null | undefined][])
    .filter((entry): entry is [string, number] => !!entry[1]);
}

/** "8.475,55", "100" ou "89.5" em inteiro com `digits` casas; null se não for número válido. */
function scaled(text: string, digits: number): number | null {
  const value = text.trim(), plain = value.includes(',') ? value.replace(/\./g, '').replace(',', '.') : value;
  const match = /^(\d{1,9})(?:\.(\d+))?$/.exec(plain);
  if (!match || (match[2]?.length ?? 0) > digits) return null;
  return Number(match[1] + (match[2] ?? '').padEnd(digits, '0'));
}
const written = (value: number, digits: number) => (value / 10 ** digits).toFixed(digits).replace('.', ',');
export const cents = (text: string) => scaled(text, 2);
export const reais = (value: number) => written(value, 2);

export function formFromTable(table: Pick<TaxTable, 'data'>): TaxForm {
  if ('ceilingCents' in table.data) return { rate: reais(table.data.rateBps), ceiling: reais(table.data.ceilingCents) };
  const { brackets, simplifiedCents, reduction } = table.data, form: TaxForm = { count: String(brackets.length), simplified: reais(simplifiedCents), fullUpTo: reais(reduction.fullUpToCents), upTo: reais(reduction.upToCents), base: reais(reduction.baseCents), factor: written(reduction.factorPpm, 6) };
  brackets.forEach((item, index) => { form[`limit${index}`] = item.upToCents === null ? '' : reais(item.upToCents); form[`rate${index}`] = reais(item.rateBps); form[`deduct${index}`] = reais(item.deductCents); });
  return form;
}

export function tableFromForm(kind: TaxTable['kind'], form: TaxForm): InssData | IrrfData | null {
  let valid = true;
  const read = (key: string, digits = 2) => { const value = scaled(form[key] ?? '', digits); if (value === null) valid = false; return value ?? 0; };
  if (kind === 'INSS') { const data = { rateBps: read('rate'), ceilingCents: read('ceiling') }; return valid ? data : null; }
  const total = Number(form.count);
  const data: IrrfData = {
    brackets: Array.from({ length: total }, (_, index) => ({ upToCents: index === total - 1 ? null : read(`limit${index}`), rateBps: read(`rate${index}`), deductCents: read(`deduct${index}`) })),
    simplifiedCents: read('simplified'), reduction: { fullUpToCents: read('fullUpTo'), upToCents: read('upTo'), baseCents: read('base'), factorPpm: read('factor', 6) },
  };
  return valid ? data : null;
}
