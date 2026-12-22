'use client';
// Tela Convites (CONV-T1): link pessoal com plano e dias grátis. O sistema não manda nada: o admin copia ou abre o WhatsApp.
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { PRELAUNCH, PUBLIC_ORIGIN } from '@/lib/prelaunch';
import { inviteLink } from '@/lib/waitlist-invite';
import { dateTimeText } from '@/lib/platform-admin-lists';
import { INVITE_PLANS, trialInviteMessage, trialInviteWhatsapp } from '@/lib/signup-invites';

export type SignupInvite = {
  id: string; label: string; planId: string; trialDays: number; createdAt: string; expiresAt: string; createdBy: string | null;
  status: 'waiting' | 'used' | 'expired' | 'canceled'; usedAt: string | null; establishmentId: string | null; restaurantName: string | null; trialEndsAt: string | null;
};
const STATUS = { waiting: ['Aguardando', 'bg-amber-50 text-amber-900'], used: ['Usado', 'bg-emerald-50 text-emerald-800'], expired: ['Vencido', 'bg-cream text-muted'], canceled: ['Cancelado', 'bg-cream text-muted'] } as const;
const field = 'mt-1 min-h-11 w-full rounded-xl border border-outline bg-white p-3';

export function InviteList({ items, busy, onCancel }: { items: SignupInvite[]; busy: boolean; onCancel: (id: string) => void }) {
  if (!items.length) return <p className="rounded-2xl border border-outline bg-white p-5 text-muted">Nenhum convite criado ainda.</p>;
  return <ul className="space-y-3">{items.map(item => <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-outline bg-white p-4 text-sm">
    <div className="min-w-0 space-y-1">
      <p className="break-words text-base font-bold">{item.label}</p>
      <p>{INVITE_PLANS[item.planId]?.name ?? item.planId} · {item.trialDays} {item.trialDays === 1 ? 'dia grátis' : 'dias grátis'}</p>
      <p className="text-muted">Criado em {dateTimeText(item.createdAt)}{item.createdBy ? ` por ${item.createdBy}` : ''}</p>
      {item.status === 'waiting' && <p className="text-muted">O link vale até {dateTimeText(item.expiresAt)}</p>}
      {item.status === 'used' && item.establishmentId && <p><Link href={`/admin/restaurants/${item.establishmentId}`} className="font-bold text-action underline">{item.restaurantName || 'Ver restaurante'}</Link> entrou em {dateTimeText(item.usedAt)}{item.trialEndsAt ? `. Teste até ${dateTimeText(item.trialEndsAt)}` : ''}</p>}
    </div>
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS[item.status][1]}`}>{STATUS[item.status][0]}</span>
      {item.status === 'waiting' && <button type="button" disabled={busy} onClick={() => onCancel(item.id)} className="min-h-11 rounded-full border border-outline px-4 font-bold disabled:opacity-60">Cancelar convite</button>}
    </div>
  </li>)}</ul>;
}

export function InviteLink({ link, planId, days }: { link: string; planId: string; days: number }) {
  const [text, setText] = useState(() => trialInviteMessage({ planId, days }, link)), [copied, setCopied] = useState('');
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied('Mensagem copiada'); } catch { setCopied('Não consegui copiar. Selecione o texto e copie.'); } };
  return <section aria-label="Convite criado" className="space-y-3 rounded-2xl border border-action bg-peach p-4 text-sm">
    <h2 className="text-lg font-black">Convite pronto</h2>
    <p>O link só aparece agora. Se perder, cancele este convite e crie outro.</p>
    <p className="break-all rounded-xl bg-white p-3 font-mono text-xs">{link}</p>
    <label className="block font-bold">Mensagem<textarea rows={6} value={text} onChange={event => { setText(event.target.value); setCopied(''); }} className={`${field} font-normal`} /></label>
    <div className="flex flex-wrap gap-2">
      <a href={trialInviteWhatsapp(text)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-emerald-700 px-5 font-bold text-white">Abrir no WhatsApp</a>
      <button type="button" onClick={() => void copy()} className="min-h-11 rounded-full border border-outline bg-white px-5 font-bold">Copiar mensagem</button>
    </div>
    {copied && <p role="status" className="font-bold">{copied}</p>}
  </section>;
}

export default function SignupInvites() {
  const [items, setItems] = useState<SignupInvite[] | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const [label, setLabel] = useState(''), [planId, setPlanId] = useState('essential'), [days, setDays] = useState('90');
  const [created, setCreated] = useState<{ link: string; planId: string; days: number } | null>(null);
  const load = useCallback(async () => {
    try { const response = await fetch('/api/platform-admin/signup-invites', { cache: 'no-store' }); if (!response.ok) throw Error(); setItems((await response.json()).items); } catch { setError('Não foi possível carregar os convites.'); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function send(path: string, body: unknown) {
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/platform-admin/signup-invites${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), data = await response.json().catch(() => ({}));
      if (!response.ok) { setError(data.error || 'Não foi possível salvar.'); return null; }
      return data as { token?: string };
    } catch { setError('Sem conexão. Tente de novo.'); return null; } finally { setBusy(false); void load(); }
  }
  async function create(event: FormEvent) {
    event.preventDefault(); setCreated(null);
    const data = await send('', { label, planId, trialDays: Number(days) });
    // Antes do lançamento o link aponta para este mesmo endereço, para testar; depois, para o site.
    if (data?.token) { setCreated({ link: inviteLink(PRELAUNCH ? window.location.origin : PUBLIC_ORIGIN, data.token), planId, days: Number(days) }); setLabel(''); }
  }
  return <section className="space-y-5">
    <div><h1 className="text-3xl font-black">Convites</h1><p className="text-muted">Dias grátis para quem você escolher. Cada link serve para um cadastro e vence em 30 dias. O teste vale uma vez por CNPJ.</p></div>
    <form onSubmit={create} className="grid gap-4 rounded-2xl border border-outline bg-white p-4 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
      <label className="block text-sm font-bold">Para quem é<input required maxLength={80} value={label} onChange={event => setLabel(event.target.value)} placeholder="Pizzaria do Zé" className={field} /></label>
      <label className="block text-sm font-bold">Plano<select value={planId} onChange={event => setPlanId(event.target.value)} className={field}>{Object.entries(INVITE_PLANS).map(([id, plan]) => <option key={id} value={id}>{plan.name}</option>)}</select></label>
      <label className="block text-sm font-bold">Dias grátis<input type="number" required min={1} max={120} step={1} value={days} onChange={event => setDays(event.target.value)} className={field} /></label>
      <button disabled={busy} className="min-h-11 rounded-full bg-action px-6 font-bold text-white disabled:opacity-60">Criar convite</button>
    </form>
    {error && <p role="alert" className="font-bold text-red-700">{error}</p>}
    {created && <InviteLink key={created.link} {...created} />}
    {items === null ? !error && <p>Carregando convites…</p> : <InviteList items={items} busy={busy} onCancel={id => { if (confirm('Cancelar este convite? O link deixa de funcionar.')) void send(`/${encodeURIComponent(id)}/cancel`, {}); }} />}
  </section>;
}
