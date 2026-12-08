// Visão geral do admin (F3-T32, pedido do João em 01/12/2026): os três blocos chegam juntos,
// sem a página ir mudando de tamanho enquanto cada um carrega. Um bloco com erro não impede os outros.
import type { AttentionData } from '@/components/platform-admin/AttentionQueue';
import type { RevenueMetricsData } from '@/components/platform-admin/RevenueMetrics';

export type Overview = { restaurants: number; affiliates: number; tickets: number; commissionsCents: number; payoutsCents: number };
export type OverviewPanel = {
  queue: AttentionData | null; queueError: string;
  metrics: RevenueMetricsData | null; metricsError: string;
  data: Overview | null; error: string;
};

async function read<T>(fetcher: typeof fetch, path: string): Promise<T> {
  const response = await fetcher(path, { cache: 'no-store' });
  if (!response.ok) throw Error();
  return response.json() as Promise<T>;
}

export async function loadOverviewPanel(fetcher: typeof fetch = fetch): Promise<OverviewPanel> {
  const [queue, metrics, data] = await Promise.allSettled([
    read<AttentionData>(fetcher, '/api/platform-admin/attention'),
    read<RevenueMetricsData>(fetcher, '/api/platform-admin/metrics'),
    read<Overview>(fetcher, '/api/platform-admin/overview'),
  ]);
  return {
    queue: queue.status === 'fulfilled' ? queue.value : null, queueError: queue.status === 'rejected' ? 'Não foi possível carregar a fila de atenção.' : '',
    metrics: metrics.status === 'fulfilled' ? metrics.value : null, metricsError: metrics.status === 'rejected' ? 'Não foi possível carregar os indicadores de receita.' : '',
    data: data.status === 'fulfilled' ? data.value : null, error: data.status === 'rejected' ? 'Não foi possível carregar os indicadores.' : '',
  };
}
