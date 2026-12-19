'use client';
import { useState } from 'react';
import { dateTimeText } from '@/lib/platform-admin-lists';

export type InvoiceEvent = { status: string; protocol: string | null; note: string; createdAt: string };
export type InvoiceFiscalItem = { id: string; status: string; fiscalStatus?: string | null; hasXml?: boolean; events?: InvoiceEvent[] };
export const FISCAL_LABELS: Record<string, string> = { cancel_requested: 'Cancelamento pedido', under_review: 'Em análise fiscal', denied: 'Cancelamento indeferido', replaced: 'Substituída', canceled: 'Cancelada' };
const button = 'min-h-11 rounded-full border border-outline px-4 font-bold text-action', field = 'mt-1 block min-h-11 w-full rounded-xl border border-outline px-3';

async function post(id: string, action: 'xml' | 'fiscal', body: unknown) {
  const response = await fetch(`/api/platform-admin/invoices/${encodeURIComponent(id)}/${action}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({})) as { error?: string };
  if (!response.ok) throw Error(data.error || 'Não foi possível salvar.');
}

// LANC-T1: o XML baixado no Emissor Nacional. A API confere e só grava se tudo bater.
export function XmlImport({ id, onSaved }: { id: string; onSaved: () => void }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function choose(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target, file = input.files?.[0]; if (!file) return;
    setBusy(true); setError('');
    try { if (file.size > 300_000) throw Error('O arquivo é grande demais para uma nota.'); await post(id, 'xml', { xml: await file.text() }); onSaved(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível importar.'); }
    finally { setBusy(false); input.value = ''; }
  }
  return <div className="space-y-1">
    <label className="block text-xs font-bold">Importar o XML da nota<input type="file" accept=".xml,text/xml,application/xml" disabled={busy} onChange={event => void choose(event)} className="mt-1 block min-h-11 w-full max-w-64 text-xs" /></label>
    <p className="max-w-64 text-xs text-muted">Conferimos prestador, tomador, valor e chave. Se algo não bater, nada é gravado.</p>
    {error && <p role="alert" className="max-w-64 text-xs text-red-700">{error}</p>}
  </div>;
}

export default function InvoiceFiscal({ item, onSaved }: { item: InvoiceFiscalItem; onSaved: () => void }) {
  const [open, setOpen] = useState(false), [status, setStatus] = useState('cancel_requested'), [protocol, setProtocol] = useState(''), [replacementKey, setKey] = useState(''), [note, setNote] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const final = item.status === 'canceled' || item.fiscalStatus === 'replaced';
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try { await post(item.id, 'fiscal', { status, note, ...(protocol.trim() ? { protocol } : {}), ...(status === 'replaced' ? { replacementKey } : {}) }); setOpen(false); setNote(''); setProtocol(''); setKey(''); onSaved(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar.'); } finally { setBusy(false); }
  }
  return <div className="space-y-2">
    {item.fiscalStatus && <p className="text-xs"><strong>{FISCAL_LABELS[item.fiscalStatus] || item.fiscalStatus}</strong>{!final && <span className="block text-muted">A nota continua valendo até a decisão.</span>}</p>}
    {!!item.events?.length && <details className="text-xs"><summary className="min-h-11 cursor-pointer content-center font-bold">Histórico fiscal</summary><ul className="space-y-1">{item.events.map(event => <li key={`${event.createdAt}-${event.status}`}>{dateTimeText(event.createdAt)} · {FISCAL_LABELS[event.status] || event.status}{event.protocol ? ` · ${event.protocol}` : ''}<span className="block text-muted">{event.note}</span></li>)}</ul></details>}
    {!final && item.status === 'issued' && (open ? <form onSubmit={save} className="flex max-w-64 flex-col gap-2">
      <label className="text-xs font-bold">Situação<select value={status} onChange={e => setStatus(e.target.value)} className={`${field} bg-white`}>{Object.entries(FISCAL_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="text-xs font-bold">Protocolo ou processo{status === 'canceled' ? '' : ' (opcional)'}<input required={status === 'canceled'} maxLength={120} value={protocol} onChange={e => setProtocol(e.target.value)} className={field} /></label>
      {status === 'replaced' && <label className="text-xs font-bold">Chave da nota nova<input required maxLength={60} value={replacementKey} onChange={e => setKey(e.target.value)} className={field} /></label>}
      <label className="text-xs font-bold">Observação<input required minLength={3} maxLength={500} value={note} onChange={e => setNote(e.target.value)} className={field} /></label>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      <button disabled={busy} className="min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50">{busy ? 'Salvando…' : 'Salvar situação'}</button>
      <button type="button" onClick={() => setOpen(false)} className={button}>Fechar</button>
    </form> : <button type="button" onClick={() => setOpen(true)} className={button}>Registrar situação fiscal</button>)}
  </div>;
}
