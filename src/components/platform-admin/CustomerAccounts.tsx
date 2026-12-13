'use client';
// Contas de cliente do cardápio online (F3-T36 do repositório Anfc-Cardapios, spec 2026-12-12, seção 3.3):
// o admin busca pelo e-mail exato, vê só o necessário (nunca endereço nem celular) e suspende ou reativa.
import { useState } from 'react';
import { dateText, dateTimeText } from '@/lib/platform-admin-lists';

export const SUSPENSION_REASONS = {
  misuse: 'Pedidos falsos, trote ou uso em desacordo com os Termos',
  security: 'Risco à segurança da conta ou do sistema',
  authority: 'Ordem de autoridade',
  underage: 'Menor de 18 anos',
} as const;
export type SuspensionReason = keyof typeof SUSPENSION_REASONS;
export type AdminCustomer = {
  id: string; email: string; createdAt: string; lastSeenAt: string; ordersCount: number; status: 'active' | 'suspended';
  suspension: { at: string; reason: SuspensionReason | null; note: string | null; emailSent: boolean } | null;
};
type Form = { reason: SuspensionReason; note: string };

const button = 'min-h-11 rounded-full border border-outline px-4 font-bold disabled:opacity-50';
const primary = 'min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50';

export function CustomerAccountView({ customer, searched, busy, error, form, onForm, onSubmit, onReactivate, onResend }: {
  customer: AdminCustomer | null; searched: boolean; busy: boolean; error: string | null; form: Form | null;
  onForm: (form: Form | null) => void; onSubmit: () => void; onReactivate: () => void; onResend: () => void;
}) {
  if (!customer) return searched ? <p className="text-sm text-muted">Nenhuma conta de cliente com este e-mail.</p> : null;
  const suspended = customer.status === 'suspended' && customer.suspension;
  return <section aria-labelledby="customer-title" className="space-y-3 rounded-2xl border border-outline bg-white p-5">
    <h2 id="customer-title" className="text-xl font-black">{customer.email}</h2>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    <ul className="space-y-1 text-sm">
      <li>Conta criada em {dateText(customer.createdAt)}</li>
      <li>Última entrada em {dateText(customer.lastSeenAt)}</li>
      <li>{customer.ordersCount === 1 ? '1 pedido' : `${customer.ordersCount} pedidos`}</li>
      <li>Situação: <strong>{suspended ? 'Suspensa' : 'Ativa'}</strong></li>
    </ul>
    {suspended && <div className="space-y-1 rounded-xl border border-outline p-4 text-sm">
      <p>Suspensa em {dateTimeText(customer.suspension!.at)}{customer.suspension!.reason ? `: ${SUSPENSION_REASONS[customer.suspension!.reason]}` : ''}.</p>
      {customer.suspension!.note && <p>Nota interna: {customer.suspension!.note}</p>}
      {customer.suspension!.emailSent ? <p className="text-muted">O cliente recebeu o e-mail com o motivo.</p>
        : <p>E-mail não enviado ao cliente. <button type="button" disabled={busy} onClick={onResend} className="font-bold text-action underline">Reenviar e-mail</button></p>}
    </div>}
    {!form && (suspended
      ? <button type="button" disabled={busy} onClick={onReactivate} className={button}>Reativar conta</button>
      : <button type="button" onClick={() => onForm({ reason: 'misuse', note: '' })} className={button}>Suspender conta</button>)}
    {form && <form onSubmit={event => { event.preventDefault(); onSubmit(); }} className="space-y-3 rounded-xl border border-outline p-4">
      <p className="text-sm text-muted">A conta perde todas as sessões na hora e o cliente recebe um e-mail com o motivo. Os pedidos já feitos seguem com o restaurante.</p>
      <fieldset className="space-y-1"><legend className="text-sm font-bold">Motivo</legend>
        {(Object.keys(SUSPENSION_REASONS) as SuspensionReason[]).map(key => <label key={key} className="flex min-h-11 items-center gap-2 text-sm">
          <input type="radio" name="reason" value={key} checked={form.reason === key} onChange={() => onForm({ ...form, reason: key })} />{SUSPENSION_REASONS[key]}</label>)}
      </fieldset>
      <label className="block text-sm font-bold">Nota interna (opcional)<textarea maxLength={500} value={form.note} onChange={event => onForm({ ...form, note: event.target.value })} className="mt-1 block w-full rounded-xl border border-outline p-3 font-normal" /></label>
      <p className="text-xs text-muted">A nota fica só aqui e não vai no e-mail.</p>
      <div className="flex gap-2"><button type="button" onClick={() => onForm(null)} className={button}>Cancelar</button><button disabled={busy} className={primary}>Confirmar suspensão</button></div>
    </form>}
  </section>;
}

export default function CustomerAccounts() {
  const [email, setEmail] = useState(''), [customer, setCustomer] = useState<AdminCustomer | null>(null), [searched, setSearched] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null), [form, setForm] = useState<Form | null>(null);
  async function call(path: string, body?: unknown) {
    const response = await fetch(`/api/platform-admin${path}`, body === undefined ? { cache: 'no-store' } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = await response.json().catch(() => ({})) as { error?: string; customer?: AdminCustomer; emailSent?: boolean };
    return { ok: response.ok, status: response.status, data };
  }
  async function search(address = email) {
    setBusy(true); setError(null);
    const result = await call(`/customers?email=${encodeURIComponent(address.trim())}`);
    setBusy(false); setSearched(true); setForm(null);
    if (result.ok) setCustomer(result.data.customer ?? null);
    else { setCustomer(null); if (result.status !== 404) setError(result.data.error || 'Não foi possível consultar.'); }
  }
  async function act(path: string, body: unknown) {
    if (!customer) return;
    setBusy(true); setError(null);
    const result = await call(`/customers/${encodeURIComponent(customer.id)}/${path}`, body);
    if (!result.ok) { setBusy(false); setError(result.data.error || 'Ação não concluída.'); return; }
    setForm(null); await search(customer.email); 
    if (result.data.emailSent === false) setError('A conta foi atualizada, mas o e-mail ao cliente não foi enviado. Use "Reenviar e-mail".');
  }
  return <section className="space-y-5">
    <div><h1 className="text-3xl font-black">Clientes</h1><p className="text-muted">Contas de cliente do cardápio online. Busque pelo e-mail completo.</p></div>
    <form onSubmit={event => { event.preventDefault(); if (email.trim()) void search(); }} className="flex flex-wrap gap-2">
      <label className="min-w-64 flex-1"><span className="sr-only">E-mail do cliente</span><input type="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="E-mail do cliente" className="min-h-11 w-full rounded-xl border border-outline px-3" /></label>
      <button disabled={busy} className={primary}>Buscar</button>
    </form>
    <CustomerAccountView customer={customer} searched={searched} busy={busy} error={error} form={form} onForm={setForm}
      onSubmit={() => form && void act('suspend', { reason: form.reason, ...(form.note.trim() ? { note: form.note.trim() } : {}) })}
      onReactivate={() => void act('reactivate', {})} onResend={() => void act('suspension-email', {})} />
  </section>;
}
