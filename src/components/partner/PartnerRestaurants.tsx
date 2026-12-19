'use client';
import { useState } from 'react';
import { REFERRAL_STATUS_LABELS, dateText, labelOf } from '@/lib/platform-admin-lists';
import { SUBSCRIPTION_LABELS } from '@/lib/platform-admin-restaurants';

export type PartnerRestaurant = { id: string; name: string; status: string; referredAt: string; earningsCents: number; reviewStatus: string; reviewNote: string | null; appealOpen: boolean };
const money = (cents: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);

// LANC-T1: o afiliado vê a decisão sobre cada indicação e pede revisão por aqui.
function AppealForm({ restaurant, onSent, onCancel }: { restaurant: PartnerRestaurant; onSent: (protocol: string) => void; onCancel: () => void }) {
  const [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function send(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/affiliates/appeals', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ restaurantId: restaurant.id, message }) });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Não foi possível enviar.');
      onSent(data.protocol);
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível enviar.'); setBusy(false); }
  }
  return <form onSubmit={send} className="space-y-3 rounded-2xl border border-outline bg-peach p-4">
    <h3 className="font-black">Pedir revisão: {restaurant.name}</h3>
    <label className="block text-sm font-bold">O que devemos rever?<textarea required minLength={10} maxLength={2000} value={message} onChange={e => setMessage(e.target.value)} className="mt-1 block min-h-24 w-full rounded-xl border border-outline bg-white p-3" /></label>
    <p className="text-xs text-muted">Uma pessoa da equipe lê o pedido. Não envie documentos por aqui: se precisarmos de algum, pedimos por e-mail.</p>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <div className="flex flex-wrap gap-2"><button disabled={busy} className="min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50">{busy ? 'Enviando…' : 'Enviar pedido'}</button><button type="button" onClick={onCancel} className="min-h-11 rounded-full border border-outline px-4">Cancelar</button></div>
  </form>;
}

export default function PartnerRestaurants({ items, onChanged }: { items: PartnerRestaurant[]; onChanged: () => void }) {
  const [asking, setAsking] = useState<PartnerRestaurant | null>(null), [protocol, setProtocol] = useState('');
  return <section className="space-y-4 rounded-3xl border border-outline bg-white p-6">
    <h2 className="font-black text-muted">Restaurantes</h2>
    {protocol && <p role="status" className="text-sm font-bold">Pedido enviado. Protocolo: <span className="break-all">{protocol}</span></p>}
    {asking && <AppealForm key={asking.id} restaurant={asking} onCancel={() => setAsking(null)} onSent={value => { setProtocol(value); setAsking(null); onChanged(); }} />}
    {items.length === 0 ? <p className="text-sm text-muted">Nenhum restaurante indicado ainda.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm">
      <thead><tr>{['Restaurante', 'Cadastro', 'Situação', 'Sua indicação', 'Comissões'].map(title => <th key={title} className="p-2">{title}</th>)}</tr></thead>
      <tbody>{items.map(item => <tr key={item.id} className="align-top">
        <td className="p-2">{item.name}</td><td className="p-2">{dateText(item.referredAt)}</td><td className="p-2">{labelOf(SUBSCRIPTION_LABELS, item.status)}</td>
        <td className="p-2">{labelOf(REFERRAL_STATUS_LABELS, item.reviewStatus)}
          {item.reviewNote && <span className="block text-xs text-muted">{item.reviewNote}</span>}
          {item.reviewStatus !== 'approved' && (item.appealOpen ? <span className="block text-xs font-bold">Pedido de revisão em andamento</span> : <button type="button" onClick={() => { setProtocol(''); setAsking(item); }} className="block min-h-11 font-bold text-action underline">Pedir revisão</button>)}
        </td>
        <td className="p-2">{money(item.earningsCents)}</td>
      </tr>)}</tbody>
    </table></div>}
  </section>;
}
