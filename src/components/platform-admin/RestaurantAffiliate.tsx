'use client';
// "Definir afiliado" (spec Anfc-Cardapios 2026-12-17-convite-e-definir-afiliado): põe ou troca a indicação
// enquanto o restaurante não tem comissão nem indicação analisada. Vale dos próximos pagamentos.
import { useState, type FormEvent } from 'react';

export default function RestaurantAffiliate({ id, current }: { id: string; current: string | null }) {
  const [shown, setShown] = useState(current), [code, setCode] = useState(''), [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [done, setDone] = useState('');
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setDone(''); setBusy(true);
    try {
      const response = await fetch(`/api/platform-admin/restaurants/${encodeURIComponent(id)}/affiliate`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: code.trim().toUpperCase(), reason: reason.trim() }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setError(data.error || 'Não foi possível salvar.'); return; }
      setShown(data.affiliate); setCode(''); setReason(''); setDone('Indicação salva. A comissão vale a partir do próximo pagamento.');
    } catch { setError('Sem conexão. Tente de novo.'); } finally { setBusy(false); }
  }
  return <section className="space-y-3 rounded-2xl border border-outline bg-white p-5">
    <h2 className="text-lg font-black">Afiliado que indicou</h2>
    <p className="text-sm">Atual: <strong>{shown || 'nenhum'}</strong></p>
    <p className="text-sm text-muted">Use quando a indicação não foi registrada no cadastro. Só dá para mudar enquanto o restaurante não gerou comissão nem teve a indicação analisada. A comissão vale dos próximos pagamentos; o desconto do afiliado não é aplicado depois do cadastro.</p>
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[12rem_1fr_auto] sm:items-end">
      <label className="block text-sm font-bold">Código do afiliado<input value={code} onChange={e => setCode(e.target.value.toUpperCase())} maxLength={12} required className="mt-1 block min-h-11 w-full rounded-xl border border-outline p-3 font-mono" /></label>
      <label className="block text-sm font-bold">Motivo<input value={reason} onChange={e => setReason(e.target.value)} minLength={3} maxLength={500} required placeholder="Ex.: indicou pelo Instagram e o dono não usou o link" className="mt-1 block min-h-11 w-full rounded-xl border border-outline p-3" /></label>
      <button type="submit" disabled={busy} className="min-h-11 rounded-full bg-action px-5 font-bold text-white disabled:opacity-60">{busy ? 'Salvando…' : shown ? 'Trocar afiliado' : 'Definir afiliado'}</button>
    </form>
    {error && <p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
    {done && <p role="status" className="text-sm font-bold text-emerald-700">{done}</p>}
  </section>;
}
