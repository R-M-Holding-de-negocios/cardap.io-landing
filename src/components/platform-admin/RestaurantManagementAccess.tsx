'use client';
// Acesso antecipado no detalhe do restaurante (repositório Anfc-Cardapios): a Gestão (tarefa G-T8) e o
// cardápio online (tarefa D-T7) vêm com o plano Pro; aqui o admin libera para um restaurante fora do
// Pro, ou retira. Retirar não apaga nada do restaurante: só fecha a entrada.
import { useState } from 'react';

export type ManagementAccess = { earlyAccess: boolean; byPlan: boolean; available: boolean };
type Action = 'enable' | 'disable';
/** O que muda entre a Gestão e o cardápio online: rota, campo da resposta e textos (com gênero). */
export type EarlyAccessFeature = {
  path: 'management' | 'online'; field: 'management' | 'online'; title: string; intro: string;
  byPlan: string; early: string; none: string; enable: string; enabled: string; enableReason: string;
};
export const MANAGEMENT_ACCESS: EarlyAccessFeature = {
  path: 'management', field: 'management', title: 'Gestão (estoque e custos)',
  intro: 'A Gestão faz parte do plano Pro. O acesso antecipado libera para um restaurante de outro plano. Retirar não apaga o estoque nem as fichas: o restaurante só deixa de entrar.',
  byPlan: 'Incluída no plano Pro', early: 'Liberada por acesso antecipado', none: 'Não liberada', enable: 'Liberar a Gestão', enabled: 'Gestão liberada para este restaurante.', enableReason: 'liberar a Gestão',
};
export const ONLINE_ACCESS: EarlyAccessFeature = {
  path: 'online', field: 'online', title: 'Cardápio online (delivery)',
  intro: 'O cardápio online faz parte do plano Pro. O acesso antecipado libera para um restaurante de outro plano. Retirar não apaga a loja nem os pedidos: o link da loja some e o painel do delivery fecha.',
  byPlan: 'Incluído no plano Pro', early: 'Liberado por acesso antecipado', none: 'Não liberado', enable: 'Liberar o cardápio online', enabled: 'Cardápio online liberado para este restaurante.', enableReason: 'liberar o cardápio online',
};
const button = 'min-h-11 rounded-full border border-outline px-4 font-bold text-action disabled:opacity-60';

export function EarlyAccessStatus({ feature, access, busy, onPick }: { feature: EarlyAccessFeature; access: ManagementAccess; busy: boolean; onPick: (action: Action) => void }) {
  const status = access.byPlan ? feature.byPlan : access.earlyAccess ? feature.early : feature.none;
  return <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
    <span><strong>{status}</strong>{access.byPlan && access.earlyAccess && ' · também com acesso antecipado (continua se sair do Pro)'}</span>
    {access.earlyAccess
      ? <button type="button" disabled={busy} onClick={() => onPick('disable')} className={button}>Retirar o acesso antecipado</button>
      : <button type="button" disabled={busy} onClick={() => onPick('enable')} className={button}>{feature.enable}</button>}
  </div>;
}

export function ManagementAccessStatus({ management, busy, onPick }: { management: ManagementAccess; busy: boolean; onPick: (action: Action) => void }) {
  return <EarlyAccessStatus feature={MANAGEMENT_ACCESS} access={management} busy={busy} onPick={onPick} />;
}

export function EarlyAccessSection({ id, feature, access: initial }: { id: string; feature: EarlyAccessFeature; access?: ManagementAccess | null }) {
  const [access, setAccess] = useState(initial ?? null), [action, setAction] = useState<Action | null>(null);
  const [reason, setReason] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [done, setDone] = useState('');
  if (!access) return null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!action) return;
    setBusy(true); setError(''); setDone('');
    try {
      const response = await fetch(`/api/platform-admin/restaurants/${encodeURIComponent(id)}/${feature.path}-${action}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reason }) });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Não foi possível alterar o acesso.');
      setAccess(data[feature.field]); setDone(action === 'enable' ? feature.enabled : 'Acesso antecipado retirado.'); setReason(''); setAction(null);
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível alterar o acesso.'); }
    finally { setBusy(false); }
  }

  return <section className="space-y-3 rounded-2xl border border-outline bg-white p-5">
    <h2 className="text-lg font-black">{feature.title}</h2>
    <p className="text-sm text-muted">{feature.intro}</p>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {done && <p role="status" className="rounded-xl bg-peach p-3 text-sm">{done}</p>}
    <EarlyAccessStatus feature={feature} access={access} busy={busy} onPick={picked => { setAction(picked); setError(''); setDone(''); }} />
    {action && <form onSubmit={submit} className="space-y-2">
      <label className="block text-sm font-bold">Motivo (fica na auditoria) — {action === 'enable' ? feature.enableReason : 'retirar o acesso antecipado'}
        <input required minLength={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} className="mt-1 w-full rounded-xl border border-outline px-3 py-2 font-normal" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={button}>{busy ? 'Salvando…' : 'Confirmar'}</button>
        <button type="button" disabled={busy} onClick={() => setAction(null)} className={button}>Cancelar</button>
      </div>
    </form>}
  </section>;
}

export default function RestaurantManagementAccess({ id, management }: { id: string; management?: ManagementAccess | null }) {
  return <EarlyAccessSection id={id} feature={MANAGEMENT_ACCESS} access={management} />;
}

export function RestaurantOnlineAccess({ id, online }: { id: string; online?: ManagementAccess | null }) {
  return <EarlyAccessSection id={id} feature={ONLINE_ACCESS} access={online} />;
}
