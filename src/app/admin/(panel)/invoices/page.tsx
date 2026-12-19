'use client';
// N-T1: notas da mensalidade. Spec no repositório do SaaS:
// docs/superpowers/specs/2026-12-03-nota-mensalidade-design.md.
import { useCallback, useEffect, useState } from 'react';
import MonthlyExports from '@/components/platform-admin/MonthlyExports';
import InvoiceTable, { money, type InvoiceFiscal, type InvoiceRow } from '@/components/platform-admin/InvoiceTable';

export default function AdminInvoices() {
  const [items, setItems] = useState<InvoiceRow[]>([]);
  const [revenue, setRevenue] = useState<{ last12mCents: number } | null>(null), [fiscal, setFiscal] = useState<InvoiceFiscal | null>(null);
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/platform-admin/invoices', { cache: 'no-store' });
      if (!response.ok) throw Error();
      const data = await response.json() as { invoices: InvoiceRow[]; revenue: { last12mCents: number }; fiscal: InvoiceFiscal };
      setItems(data.invoices); setRevenue(data.revenue); setFiscal(data.fiscal);
    } catch { setError('Não foi possível carregar as notas.'); } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function registrar(id: string, data: { number: string; accessKey: string; link: string }) {
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/platform-admin/invoices/${encodeURIComponent(id)}/issued`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data),
      });
      const body = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw Error(body.error || 'Não foi possível registrar a nota.');
      await load();
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'Não foi possível registrar a nota.'); } finally { setBusy(false); }
  }

  // 18/12/2026: nota emitida e depois estornada; o admin cancela no emissor e registra o protocolo.
  async function cancelar(id: string, protocol: string) {
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/platform-admin/invoices/${encodeURIComponent(id)}/canceled`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ protocol }),
      });
      const body = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw Error(body.error || 'Não foi possível registrar o cancelamento.');
      await load();
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'Não foi possível registrar o cancelamento.'); } finally { setBusy(false); }
  }

  const pendentes = items.filter(item => !['issued', 'canceled'].includes(item.status)), aCancelar = items.filter(item => item.status === 'issued' && item.cancelDueAt && !item.fiscalStatus);
  return <div className="space-y-5">
    <div>
      <h1 className="text-2xl font-black">Notas da mensalidade</h1>
      <p className="mt-1 text-sm text-muted">Toda mensalidade paga vira uma nota a emitir. Copie os dados, emita no Emissor Nacional e registre o número aqui.</p>
    </div>
    {revenue && <p className="rounded-2xl border border-outline bg-white p-4 text-sm font-bold text-muted">Faturamento dos últimos 12 meses: {money(revenue.last12mCents)}</p>}
    {aCancelar.length > 0 && <p className="rounded-2xl border border-red-300 bg-white p-4 text-sm font-bold text-red-700">{aCancelar.length === 1 ? '1 nota precisa' : `${aCancelar.length} notas precisam`} ser cancelada(s) no emissor: o pagamento foi estornado depois da emissão.</p>}
    {error && <p className="rounded-2xl border border-action bg-peach p-4 text-sm font-bold text-action">{error}</p>}
    {loading ? <p className="text-muted">Carregando…</p> : <>
      <p className="text-sm text-muted">{pendentes.length === 0 ? 'Nenhuma nota esperando.' : `${pendentes.length} nota(s) esperando emissão.`}{busy && ' Salvando…'}</p>
      {fiscal && <InvoiceTable items={items} fiscal={fiscal} onIssued={(id, data) => void registrar(id, data)} onCanceled={(id, protocol) => void cancelar(id, protocol)} onChanged={() => void load()} />}
    </>}
    <MonthlyExports />
    <p className="text-xs text-muted">Valor total emitido e guardado aqui é só registro: a nota de verdade é a do Emissor Nacional.</p>
  </div>;
}
