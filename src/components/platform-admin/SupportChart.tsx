import { supportAreaLabel } from '@/lib/support-areas';

// Gráfico do Atendimento (17/12/2026): em que parte do sistema os restaurantes tiveram problema.
export type SupportSummary = { days: number; total: number; areas: { area: string; count: number }[] };

export default function SupportChart({ data }: { data: SupportSummary }) {
  const top = Math.max(1, ...data.areas.map(item => item.count));
  return <section aria-labelledby="support-chart-title" className="rounded-2xl border border-outline bg-white p-5">
    <h2 id="support-chart-title" className="text-lg font-black">Onde os restaurantes tiveram problema</h2>
    <p className="text-sm text-muted">Chamados dos restaurantes nos últimos {data.days} dias: {data.total}. A lista de espera fica de fora.</p>
    {data.areas.length === 0
      ? <p className="mt-3 text-sm text-muted">Nenhum chamado de restaurante nos últimos {data.days} dias.</p>
      : <ul className="mt-4 space-y-2">
        {data.areas.map(item => <li key={item.area} className="grid grid-cols-[minmax(0,11rem)_1fr_2.5rem] items-center gap-3 text-sm">
          <span className="truncate font-bold">{supportAreaLabel(item.area)}</span>
          <span aria-hidden="true" className="h-3 rounded-full bg-peach"><span className="block h-3 rounded-full bg-action" style={{ width: `${Math.max(4, Math.round(item.count / top * 100))}%` }} /></span>
          <span className="text-right font-black">{item.count}</span>
        </li>)}
      </ul>}
  </section>;
}
