'use client';
// Prioridade 2, parte C: tabelas de INSS e IR. Só a confirmada entra no cálculo do repasse de CPF.
import { useState } from 'react';
import { dateText, monthText } from '@/lib/platform-admin-lists';
import { formFromTable, money, percent, tableFromForm, type TaxForm, type TaxTable } from '@/lib/payout-taxes';

const field = 'mt-1 block min-h-11 w-full rounded-xl border border-outline bg-white p-3';
const KIND = { INSS: 'INSS', IRRF: 'Imposto de Renda' } as const;

export function TaxTableCard({ table, onConfirm }: { table: TaxTable; onConfirm: (id: string) => void }) {
  const { data } = table;
  return <article className="space-y-3 rounded-2xl border border-outline bg-white p-5 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-black">{KIND[table.kind]} · {monthText(table.validFrom)} a {table.validTo ? monthText(table.validTo) : 'sem fim'}</h2>
      <strong className="rounded-full bg-peach px-3 py-1">{table.confirmed ? `Confirmada em ${dateText(table.confirmedAt)}` : 'Falta confirmar'}</strong></div>
    {'ceilingCents' in data ? <p>Desconto de <strong>{percent(data.rateBps)}</strong> sobre até <strong>{money(data.ceilingCents)}</strong> por mês (teto).</p> : <>
      <div className="overflow-x-auto"><table className="w-full min-w-[420px] text-left"><thead><tr><th className="py-2">Base do mês</th><th>Alíquota</th><th>Parcela a deduzir</th></tr></thead><tbody>{data.brackets.map((item, index) => <tr key={index} className="border-t border-outline"><td className="py-2">{item.upToCents === null ? 'Acima disso' : `Até ${money(item.upToCents)}`}</td><td>{item.rateBps ? percent(item.rateBps) : 'Isento'}</td><td>{money(item.deductCents)}</td></tr>)}</tbody></table></div>
      <p>Desconto simplificado: {money(data.simplifiedCents)} (usado no lugar do INSS quando é maior).</p>
      <p>Redução: imposto zero até {money(data.reduction.fullUpToCents)} no mês. Daí até {money(data.reduction.upToCents)}, abate {money(data.reduction.baseCents)} menos {(data.reduction.factorPpm / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 6 })} vezes o valor do mês.</p>
    </>}
    <p className="text-muted">Fonte: {table.source}</p>
    {!table.confirmed && <button type="button" onClick={() => onConfirm(table.id)} className="min-h-11 rounded-full bg-action px-4 font-bold text-white">Confirmar tabela</button>}
  </article>;
}

type Draft = { kind: TaxTable['kind']; validFrom: string; data: unknown; source: string; reason: string };
/** Começa com os números da tabela mais recente: no ano novo, muda-se só o que mudou. */
export function TaxTableForm({ tables, busy, onSave }: { tables: TaxTable[]; busy: boolean; onSave: (draft: Draft) => void }) {
  const start = (kind: TaxTable['kind']): TaxForm => { const last = tables.find(item => item.kind === kind); return last ? formFromTable(last) : kind === 'INSS' ? {} : { count: '5' }; };
  const [kind, setKind] = useState<TaxTable['kind']>('INSS'), [form, setForm] = useState<TaxForm>(() => start('INSS')), [validFrom, setValidFrom] = useState(''), [source, setSource] = useState(''), [reason, setReason] = useState(''), [error, setError] = useState('');
  const input = (key: string, label: string) => <label key={key} className="text-sm font-bold">{label}<input inputMode="decimal" required value={form[key] ?? ''} onChange={e => setForm({ ...form, [key]: e.target.value })} className={field} /></label>;
  function submit(event: React.FormEvent) {
    event.preventDefault(); const data = tableFromForm(kind, form);
    if (!data) return setError('Há um número inválido. Use o formato 8.475,55.');
    setError(''); onSave({ kind, validFrom, data, source, reason });
  }
  return <form onSubmit={submit} className="space-y-4 rounded-2xl border border-outline bg-white p-5">
    <h2 className="text-lg font-black">Cadastrar tabela nova</h2>
    <p className="text-sm text-muted">Use quando o governo publicar valores novos, normalmente em janeiro. Os campos já vêm com a última tabela. Ela vale até dezembro do ano em que começa e só entra no cálculo depois de confirmada.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-bold">Imposto<select value={kind} onChange={e => { const next = e.target.value as TaxTable['kind']; setKind(next); setForm(start(next)); }} className={field}><option value="INSS">INSS</option><option value="IRRF">Imposto de Renda</option></select></label>
      <label className="text-sm font-bold">Vale a partir de<input type="month" required value={validFrom} onChange={e => setValidFrom(e.target.value)} className={field} /></label>
    </div>
    {kind === 'INSS' ? <div className="grid gap-3 sm:grid-cols-2">{input('rate', 'Desconto (%)')}{input('ceiling', 'Teto do mês (R$)')}</div> : <>
      {Array.from({ length: Number(form.count) }, (_, index) => <div key={index} className="grid gap-3 sm:grid-cols-3">
        {index === Number(form.count) - 1 ? <p className="content-center text-sm font-bold">Acima da faixa anterior</p> : input(`limit${index}`, `Faixa ${index + 1}: até (R$)`)}{input(`rate${index}`, 'Alíquota (%)')}{input(`deduct${index}`, 'Parcela a deduzir (R$)')}</div>)}
      <div className="grid gap-3 sm:grid-cols-2">{input('simplified', 'Desconto simplificado (R$)')}{input('fullUpTo', 'Imposto zero até (R$)')}{input('upTo', 'Redução parcial até (R$)')}{input('base', 'Redução: valor inicial (R$)')}{input('factor', 'Redução: multiplicador')}</div>
    </>}
    <label className="block text-sm font-bold">Fonte oficial<input required minLength={3} maxLength={300} placeholder="Nome e data da portaria ou da lei" value={source} onChange={e => setSource(e.target.value)} className={field} /></label>
    <label className="block text-sm font-bold">Motivo ou observação<input required minLength={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} className={field} /></label>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <button disabled={busy} className="min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50">Cadastrar tabela</button>
  </form>;
}
