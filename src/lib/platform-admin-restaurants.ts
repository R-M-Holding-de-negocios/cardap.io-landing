// Lista de restaurantes do painel do administrador (F3-T32 do repositório do sistema): textos em
// português para os códigos da API, datas e os filtros. Pedido do João em 01/12/2026.

export const SUBSCRIPTION_LABELS: Record<string, string> = {
  active: 'Ativa', pending_payment: 'Aguardando pagamento', overdue: 'Em atraso', canceled: 'Cancelada', refunded: 'Estornada', trialing: 'Em teste grátis', erased: 'Dados apagados',
};
export const PLAN_LABELS: Record<string, string> = {
  basic: 'Básico', basic_v1: 'Básico', essential: 'Essencial', essential_v2: 'Essencial', pro: 'Pro', pro_v2: 'Pro',
};
export const SORT_OPTIONS = [['newest', 'Mais novos primeiro'], ['last_access', 'Último acesso'], ['name', 'Nome (A a Z)']] as const;
export const PERIOD_OPTIONS = [['', 'Qualquer data'], ['7d', 'Últimos 7 dias'], ['30d', 'Últimos 30 dias'], ['90d', 'Últimos 90 dias'], ['365d', 'Último ano']] as const;
export type RestaurantSort = typeof SORT_OPTIONS[number][0];

export const labelOf = (map: Record<string, string>, code: string | null | undefined) => (code && map[code]) || code || '—';

const DAY = 24 * 60 * 60 * 1000;
/** 01/12/2026, no horário de Brasília. */
export function dateText(value: string | number | null | undefined): string {
  const time = typeof value === 'number' ? value : value ? Date.parse(value) : Number.NaN;
  return Number.isNaN(time) ? '—' : new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(time);
}
/** Número do dia do calendário em Brasília (UTC-3, sem horário de verão). */
const brasiliaDay = (time: number) => Math.floor((time - 3 * 60 * 60 * 1000) / DAY);
/** "hoje", "ontem", "há 5 dias", "há 3 meses"; "nunca entrou" quando não há registro. */
export function agoText(value: string | number | null | undefined, now = Date.now()): string {
  const time = typeof value === 'number' ? value : value ? Date.parse(value) : Number.NaN;
  if (Number.isNaN(time)) return 'nunca entrou';
  const days = brasiliaDay(now) - brasiliaDay(time);
  if (days <= 0) return 'hoje';
  if (days === 1) return 'ontem';
  if (days < 60) return `há ${days} dias`;
  const months = Math.floor(days / 30);
  return months < 24 ? `há ${months} meses` : `há ${Math.floor(days / 365)} anos`;
}

export type RestaurantFilters = { query: string; attention: string; status: string; access: string; period: string; sort: string; cursor: string };
/** Endereço da consulta; filtro vazio não vai. */
export function restaurantsQuery(filters: RestaurantFilters, limit = 20): string {
  const params = new URLSearchParams({ limit: String(limit), sort: filters.sort || 'newest' });
  for (const key of ['query', 'attention', 'status', 'access', 'period', 'cursor'] as const) if (filters[key]) params.set(key, filters[key]);
  return `/api/platform-admin/restaurants?${params}`;
}
