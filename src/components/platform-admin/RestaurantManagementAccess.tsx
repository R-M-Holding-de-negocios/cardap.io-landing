'use client';
// Acesso antecipado à Gestão (tarefa G-T8 do repositório Anfc-Cardapios). A Gestão (estoque, compras,
// fichas técnicas e relatórios) vem com o plano Pro; aqui o admin libera para um restaurante fora
// do Pro, ou retira. Retirar não apaga nada do restaurante: só fecha a entrada.
import { useState } from 'react';

export type ManagementAccess = { earlyAccess: boolean; byPlan: boolean; available: boolean };
type Action = 'enable' | 'disable';
const button = 'min-h-11 rounded-full border border-outline px-4 font-bold text-action disabled:opacity-60';

export function ManagementAccessStatus({ management, busy, onPick }: { management: ManagementAccess; busy: boolean; onPick: (action: Action) => void }) {
  const status = management.byPlan ? 'Incluída no plano Pro' : management.earlyAccess ? 'Liberada por acesso antecipado' : 'Não liberada';
  return <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
    <span><strong>{status}</strong>{management.byPlan && management.earlyAccess && ' · também com acesso antecipado (continua se sair do Pro)'}</span>
    {management.earlyAccess
      ? <button type="button" disabled={busy} onClick={() => onPick('disable')} className={button}>Retirar o acesso antecipado</button>
      : <button type="button" disabled={busy} onClick={() => onPick('enable')} className={button}>Liberar a Gestão</button>}
  </div>;
}

export default function RestaurantManagementAccess({ id, management: initial }: { id: string; management?: ManagementAccess | null }) {
  const [management, setManagement] = useState(initial ?? null), [action, setAction] = useState<Action | null>(null);
  const [reason, setReason] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [done, setDone] = useState('');
  if (!management) return null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!action) return;
    setBusy(true); setError(''); setDone('');
    try {
      const response = await fetch(`/api/platform-admin/restaurants/${encodeURIComponent(id)}/management-${action}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reason }) });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Não foi possível alterar o acesso.');
      setManagement(data.management); setDone(action === 'enable' ? 'Gestão liberada para este restaurante.' : 'Acesso antecipado retirado.'); setReason(''); setAction(null);
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível alterar o acesso.'); }
    finally { setBusy(false); }
  }

  return <section className="space-y-3 rounded-2xl border border-outline bg-white p-5">
    <h2 className="text-lg font-black">Gestão (estoque e custos)</h2>
    <p className="text-sm text-muted">A Gestão faz parte do plano Pro. O acesso antecipado libera para um restaurante de outro plano. Retirar não apaga o estoque nem as fichas: o restaurante só deixa de entrar.</p>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {done && <p role="status" className="rounded-xl bg-peach p-3 text-sm">{done}</p>}
    <ManagementAccessStatus management={management} busy={busy} onPick={picked => { setAction(picked); setError(''); setDone(''); }} />
    {action && <form onSubmit={submit} className="space-y-2">
      <label className="block text-sm font-bold">Motivo (fica na auditoria) — {action === 'enable' ? 'liberar a Gestão' : 'retirar o acesso antecipado'}
        <input required minLength={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} className="mt-1 w-full rounded-xl border border-outline px-3 py-2 font-normal" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={button}>{busy ? 'Salvando…' : 'Confirmar'}</button>
        <button type="button" disabled={busy} onClick={() => setAction(null)} className={button}>Cancelar</button>
      </div>
    </form>}
  </section>;
}
