'use client';
// Prioridade 2, parte C: o admin vê os descontos antes de aprovar. Quem calcula é a API.
import { useState } from 'react';
import { cents, deductions, money, reais, type PayoutTaxes } from '@/lib/payout-taxes';

const field = 'mt-1 block min-h-11 w-full rounded-xl border border-outline p-3';
export type PayoutPreview = PayoutTaxes & { grossCents: number; netCents: number };

export function PayoutSummary({ preview }: { preview: PayoutPreview }) {
  return <div role="status" className="space-y-1 rounded-xl bg-peach p-4 text-sm">
    <p>Valor do repasse: <strong>{money(preview.grossCents)}</strong></p>
    {deductions(preview).map(([label, value]) => <p key={label}>{label}: − {money(value)}</p>)}
    {deductions(preview).length === 0 && <p>Sem descontos.</p>}
    <p className="text-base font-black">O Pix sai por {money(preview.netCents)}</p>
    {preview.personType === 'PJ' && <p>Afiliado com CNPJ: o Pix só libera depois que você registrar a nota fiscal dele em Repasses.</p>}
  </div>;
}

type Props = { affiliateId: string; personType: string | null; ready: boolean; confirmed: boolean; onSaved: () => void };
export default function PayoutApproval({ affiliateId, personType, ready, confirmed, onSaved }: Props) {
  const [amount, setAmount] = useState(''), [period, setPeriod] = useState(new Date().toISOString().slice(0, 7)), [reason, setReason] = useState('');
  const [inss, setInss] = useState(''), [iss, setIss] = useState(''), [other, setOther] = useState(''), [note, setNote] = useState('');
  const [preview, setPreview] = useState<PayoutPreview | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState(''), [saved, setSaved] = useState('');
  // Mudou qualquer valor, o cálculo que estava na tela não vale mais.
  const change = (set: (value: string) => void) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { set(event.target.value); setPreview(null); setSaved(''); };

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError(''); setSaved('');
    const amountCents = cents(amount), optional = [inss, iss, other].map(value => value.trim() ? cents(value) : undefined);
    if (!amountCents || optional.includes(null)) return setError('Confira os valores: use números como 100,00.');
    const [inssCents, issCents, otherCents] = optional, values = { amountCents, inssCents, issCents, otherCents, taxNote: note.trim() || undefined };
    setBusy(true);
    try {
      const response = await fetch(`/api/platform-admin/affiliates/${encodeURIComponent(affiliateId)}/${preview ? 'payouts' : 'payout-preview'}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(preview ? { ...values, period, reason, expectedNetCents: preview.netCents } : values) });
      const data = await response.json();
      if (!response.ok) { setPreview(null); throw Error(data.error || 'Não foi possível concluir.'); }
      if (!preview) return setPreview(data);
      setSaved(`Repasse aprovado. O Pix de ${money(preview.netCents)} está em Repasses.`);
      setPreview(null); setAmount(''); setReason(''); setInss(''); setIss(''); setOther(''); setNote(''); onSaved();
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível concluir.'); } finally { setBusy(false); }
  }

  return <form onSubmit={submit} className="space-y-3 rounded-xl border border-outline p-4">
    <h3 className="font-black">Aprovar repasse</h3>
    <p className="text-sm text-muted">Primeiro calcule os descontos, depois aprove. A aprovação reserva o saldo; o Pix é enviado na tela Repasses.</p>
    {!confirmed && <p role="note" className="text-sm font-bold text-red-700">Confirme primeiro o cadastro fiscal deste afiliado, mais acima.</p>}
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-bold">Valor do repasse, sem descontos (R$)<input inputMode="decimal" required placeholder="100,00" value={amount} onChange={change(setAmount)} className={field} /></label>
      <label className="text-sm font-bold">Mês das comissões<input type="month" required value={period} onChange={e => setPeriod(e.target.value)} className={field} /></label>
    </div>
    <details className="rounded-xl border border-outline p-3"><summary className="min-h-11 cursor-pointer content-center text-sm font-bold">Ajustar descontos (só se a contadora orientar)</summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {personType === 'PF' && <label className="text-sm font-bold">INSS no lugar do calculado (R$)<input inputMode="decimal" placeholder={reais(0)} value={inss} onChange={change(setInss)} className={field} /></label>}
        <label className="text-sm font-bold">ISS (R$)<input inputMode="decimal" value={iss} onChange={change(setIss)} className={field} /></label>
        <label className="text-sm font-bold">Outras retenções (R$)<input inputMode="decimal" value={other} onChange={change(setOther)} className={field} /></label>
      </div>
      <label className="mt-3 block text-sm font-bold">Motivo do ajuste<input maxLength={300} value={note} onChange={change(setNote)} className={field} /></label>
    </details>
    {preview && <><PayoutSummary preview={preview} /><label className="block text-sm font-bold">Motivo ou observação<textarea required minLength={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} className={field} /></label></>}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {saved && <p role="status" className="text-sm font-bold">{saved}</p>}
    <button disabled={busy || !ready || !confirmed} className="min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50">{busy ? 'Aguarde…' : preview ? `Aprovar Pix de ${money(preview.netCents)}` : 'Calcular descontos'}</button>
  </form>;
}
