'use client';
// Exclusão dos dados do restaurante (F3-T29 do repositório Anfc-Cardapios, spec 2026-12-01-exclusao-por-prazo,
// seção 3): quando acontece, os avisos mandados e a trava do admin (decisão 4a do João, 01/12/2026).
import { useCallback, useEffect, useState } from 'react';
import { dateText } from '@/lib/platform-admin-lists';

export type ErasureData = {
  reason: 'canceled' | 'overdue' | 'ended' | 'never_paid'; accessEndedAt: string; eraseAt: string;
  warned30At: string | null; warned7At: string | null; hold: { reason: string; at: string | null; by: string | null } | null;
  erasingAt: string | null; erasedAt: string | null; recordsUntil: string | null; purgedAt: string | null; lastError: string | null;
};
const REASONS: Record<ErasureData['reason'], string> = {
  canceled: 'Assinatura cancelada', overdue: 'Mensalidade em atraso', ended: 'Acesso encerrado (estorno ou contestação)', never_paid: 'Cadastro sem pagamento',
};

/** Linhas de texto do bloco, sem nada que dependa da tela. */
export function erasureLines(e: ErasureData): string[] {
  if (e.purgedAt) return [`Dados apagados em ${dateText(e.erasedAt)}. Registros de cobrança apagados em ${dateText(e.purgedAt)}.`];
  if (e.erasedAt) return [`Dados apagados em ${dateText(e.erasedAt)}.`, `Cobrança, quem contratou e aceite dos Termos ficam até ${dateText(e.recordsUntil)}.`];
  const lines = [`${REASONS[e.reason]} desde ${dateText(e.accessEndedAt)}.`];
  if (e.erasingAt) lines.push('Exclusão em andamento.');
  else if (e.hold) lines.push(`Exclusão segura${e.hold.by ? ` por ${e.hold.by}` : ''} em ${dateText(e.hold.at)}: ${e.hold.reason}`);
  else lines.push(`Os dados serão apagados ${e.warned7At ? 'em' : 'a partir de'} ${dateText(e.eraseAt)}.`);
  const warned = [e.warned30At && `30 dias antes (${dateText(e.warned30At)})`, e.warned7At && `7 dias antes (${dateText(e.warned7At)})`].filter(Boolean);
  lines.push(warned.length ? `Aviso por e-mail mandado: ${warned.join(' e ')}.` : 'Nenhum aviso mandado ainda.');
  if (e.lastError) lines.push('A última tentativa não conseguiu cancelar a assinatura no Asaas; a rotina tenta de novo na próxima hora.');
  return lines;
}

const button = 'min-h-11 rounded-full border border-outline px-4 font-bold disabled:opacity-50';
export default function RestaurantErasure({ id }: { id: string }) {
  const [erasure, setErasure] = useState<ErasureData | null>(null), [loaded, setLoaded] = useState(false), [error, setError] = useState('');
  const [action, setAction] = useState<'hold' | 'release' | null>(null), [reason, setReason] = useState(''), [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/platform-admin/restaurants/${encodeURIComponent(id)}/erasure`, { cache: 'no-store' });
      if (!response.ok) throw Error();
      setErasure((await response.json() as { erasure: ErasureData | null }).erasure); setLoaded(true);
    } catch { setError('Não foi possível consultar a exclusão dos dados.'); }
  }, [id]);
  useEffect(() => { void load(); }, [load]);
  async function save(event: React.FormEvent) {
    event.preventDefault(); if (!action || reason.trim().length < 3) return;
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/platform-admin/restaurants/${encodeURIComponent(id)}/erasure-${action}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reason }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw Error(data.error || 'Ação não concluída.');
      setAction(null); setReason(''); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Ação não concluída.'); } finally { setBusy(false); }
  }
  if (!loaded && !error) return null;
  return <section aria-labelledby="erasure-title" className="space-y-3 rounded-2xl border border-outline bg-white p-5">
    <h2 id="erasure-title" className="text-xl font-black">Exclusão dos dados</h2>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {loaded && !erasure && <p className="text-sm text-muted">Nenhuma exclusão prevista: o restaurante está com acesso.</p>}
    {erasure && <ul className="space-y-1 text-sm">{erasureLines(erasure).map(line => <li key={line}>{line}</li>)}</ul>}
    {erasure && !erasure.erasedAt && !erasure.erasingAt && <div className="flex flex-wrap gap-2">
      {erasure.hold ? <button type="button" onClick={() => { setAction('release'); setReason(''); }} className={button}>Soltar exclusão</button>
        : <button type="button" onClick={() => { setAction('hold'); setReason(''); }} className={button}>Segurar exclusão</button>}
    </div>}
    {action && <form onSubmit={save} className="space-y-3 rounded-xl border border-outline p-4">
      <p className="text-sm text-muted">{action === 'hold' ? 'Os dados não serão apagados enquanto a exclusão estiver segura. Use em negociação ou processo na justiça.' : 'A exclusão volta a seguir o prazo. Se a data já passou, os dados saem na próxima hora (sempre 7 dias depois do último aviso).'}</p>
      <label className="block text-sm font-bold">Motivo<textarea required minLength={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} className="mt-1 block w-full rounded-xl border border-outline p-3" /></label>
      <div className="flex gap-2"><button type="button" onClick={() => setAction(null)} className={button}>Cancelar</button><button disabled={busy} className="min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50">{action === 'hold' ? 'Segurar exclusão' : 'Soltar exclusão'}</button></div>
    </form>}
  </section>;
}
