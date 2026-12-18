'use client';
import { useCallback, useEffect, useState } from 'react';
import { TaxTableCard, TaxTableForm } from '@/components/platform-admin/TaxTables';
import type { TaxTable } from '@/lib/payout-taxes';

export default function AdminTaxTables() {
  const [items, setItems] = useState<TaxTable[] | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const [target, setTarget] = useState(''), [checked, setChecked] = useState(false), [reason, setReason] = useState('');
  const load = useCallback(async () => {
    try { const response = await fetch('/api/platform-admin/tax-tables', { cache: 'no-store' }); if (!response.ok) throw Error(); setItems((await response.json()).items); } catch { setError('Não foi possível carregar as tabelas.'); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function send(path: string, body: unknown) {
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/platform-admin/tax-tables${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), data = await response.json();
      if (!response.ok) throw Error(data.error || 'Não foi possível salvar.');
      await load(); return true;
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar.'); return false; } finally { setBusy(false); }
  }
  async function confirm(event: React.FormEvent) {
    event.preventDefault();
    if (await send(`/${encodeURIComponent(target)}/confirm`, { checkedByAccountant: checked, reason })) setTarget('');
  }
  return <section className="space-y-5">
    <div><h1 className="text-3xl font-black">Impostos</h1><p className="text-muted">Tabelas usadas para calcular os descontos do repasse de afiliado com CPF. Sem a tabela do mês confirmada, esse repasse não é aprovado.</p></div>
    {error && !target && <p role="alert" className="text-red-700">{error}</p>}
    {items === null ? <p>Carregando tabelas…</p> : <>{items.map(table => <TaxTableCard key={table.id} table={table} onConfirm={id => { setTarget(id); setChecked(false); setReason(''); setError(''); }} />)}
      <TaxTableForm key={items.map(item => item.id).join()} tables={items} busy={busy} onSave={draft => void send('', draft)} /></>}
    {target && <div role="dialog" aria-modal="true" aria-label="Confirmar tabela" className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"><form onSubmit={confirm} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 text-ink">
      <h2 className="text-xl font-black">Confirmar tabela</h2>
      <p className="text-sm text-muted">Depois de confirmada, a tabela não pode ser alterada. Para corrigir, cadastre outra.</p>
      <label className="flex min-h-11 items-center gap-3 text-sm font-bold"><input type="checkbox" required checked={checked} onChange={e => setChecked(e.target.checked)} className="size-5" />A contadora conferiu estes valores</label>
      <label className="block text-sm font-bold">Motivo ou observação<textarea required minLength={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} className="mt-1 block w-full rounded-xl border border-outline p-3" /></label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex justify-end gap-2"><button type="button" onClick={() => setTarget('')} className="min-h-11 rounded-full border border-outline px-4">Voltar</button><button disabled={busy} className="min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50">Confirmar</button></div>
    </form></div>}
  </section>;
}
