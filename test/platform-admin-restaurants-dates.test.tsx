// F3-T32: painel do admin com datas, ordem e organização (pedido do João em 01/12/2026).
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import RestaurantTable, { type RestaurantRow } from '@/components/platform-admin/RestaurantTable';
import { AdminNav, isCurrent } from '@/components/platform-admin/AdminShell';
import { PLAN_LABELS, SUBSCRIPTION_LABELS, agoText, dateText, labelOf, restaurantsQuery } from '@/lib/platform-admin-restaurants';

const NOW = Date.parse('2026-12-01T15:00:00.000Z'), DAY = 24 * 60 * 60 * 1000;
const row = (patch: Partial<RestaurantRow> = {}): RestaurantRow => ({
  id: 'r1', name: 'Cantina da Ana', subscriptionStatus: 'pending_payment', subscriptionPlan: 'basic_v1', accessStatus: 'active', affiliate: null, userCount: 2, supportCount: 1,
  createdAt: '2026-11-21T12:00:00.000Z', lastAccessAt: NOW - 2 * DAY, ...patch,
});

describe('datas e textos', () => {
  it('data em dd/mm/aaaa e tempo relativo', () => {
    expect(dateText('2026-11-21T12:00:00.000Z')).toBe('21/11/2026');
    expect(dateText(null)).toBe('—');
    expect(agoText(NOW - 3 * 60 * 60 * 1000, NOW)).toBe('hoje');
    expect(agoText(NOW - DAY, NOW)).toBe('ontem');
    // Conta o dia do calendário em Brasília, não blocos de 24 horas.
    const morning = Date.parse('2026-12-18T10:54:00-03:00');
    expect(agoText('2026-12-17T20:18:00-03:00', morning)).toBe('ontem');
    expect(agoText('2026-12-16T20:00:00-03:00', morning)).toBe('há 2 dias');
    expect(agoText('2026-12-18T00:01:00-03:00', Date.parse('2026-12-18T23:59:00-03:00'))).toBe('hoje');
    expect(agoText(NOW - 5 * DAY, NOW)).toBe('há 5 dias');
    expect(agoText(NOW - 95 * DAY, NOW)).toBe('há 3 meses');
    expect(agoText(null, NOW)).toBe('nunca entrou');
  });
  it('assinatura e plano em português; código desconhecido aparece como veio', () => {
    expect(labelOf(SUBSCRIPTION_LABELS, 'pending_payment')).toBe('Aguardando pagamento');
    expect(labelOf(SUBSCRIPTION_LABELS, 'active')).toBe('Ativa');
    expect(labelOf(PLAN_LABELS, 'basic_v1')).toBe('Básico');
    expect(labelOf(PLAN_LABELS, 'essential_v2')).toBe('Essencial');
    expect(labelOf(PLAN_LABELS, 'plano_novo')).toBe('plano_novo');
    expect(labelOf(PLAN_LABELS, null)).toBe('—');
  });
  it('a consulta leva ordem e período; filtro vazio não vai', () => {
    expect(restaurantsQuery({ query: '', attention: '', status: '', access: '', period: '', sort: 'newest', cursor: '' })).toBe('/api/platform-admin/restaurants?limit=20&sort=newest');
    expect(restaurantsQuery({ query: 'cantina', attention: 'overdue', status: 'active', access: 'suspended', period: '30d', sort: 'last_access', cursor: '20' }))
      .toBe('/api/platform-admin/restaurants?limit=20&sort=last_access&query=cantina&attention=overdue&status=active&access=suspended&period=30d&cursor=20');
  });
});

describe('tabela de restaurantes', () => {
  it('mostra cadastro e último acesso, em português, sem o identificador comprido', () => {
    const html = renderToStaticMarkup(<RestaurantTable items={[row({ id: 'c2a1f6d0-1111-2222-3333-444455556666' })]} onAction={() => {}} now={NOW} />);
    for (const text of ['Cadastro', 'Último acesso', '21/11/2026', 'há 10 dias', 'há 2 dias', 'Aguardando pagamento', 'Básico', '2 usuários · 1 chamado']) expect(html, text).toContain(text);
    expect(html).not.toContain('pending_payment');
    expect(html).not.toContain('basic_v1');
    expect(html).not.toContain('>c2a1f6d0-1111-2222-3333-444455556666<');
    expect(html).toContain('href="/admin/restaurants/c2a1f6d0-1111-2222-3333-444455556666"');
  });
  it('quem nunca entrou e linha antiga sem data', () => {
    const html = renderToStaticMarkup(<RestaurantTable items={[row({ lastAccessAt: null, createdAt: null })]} onAction={() => {}} now={NOW} />);
    expect(html).toContain('nunca entrou');
    expect(html).toContain('—');
  });
});

describe('página e menu', () => {
  const page = readFileSync('src/app/admin/(panel)/restaurants/page.tsx', 'utf8');
  it('a busca espera a pessoa parar de digitar e a tabela anterior fica visível enquanto carrega', () => {
    expect(page).toContain('SEARCH_WAIT_MS=400');
    expect(page).toContain('window.setTimeout(()=>{setQuery(typed);setCursor(\'\')},SEARCH_WAIT_MS)');
    expect(page).toContain("aria-busy={loading}");
    expect(page).toContain('Limpar filtros');
    expect(page).toContain('Ordenar por');
    expect(page).toContain('PERIOD_OPTIONS.map');
  });
  it('menu em grupos, com a página atual marcada', () => {
    const html = renderToStaticMarkup(<AdminNav pathname="/admin/restaurants/abc" />);
    for (const group of ['Dia a dia', 'Dinheiro', 'Sistema']) expect(html).toContain(group);
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-current="page"[^>]*>Restaurantes</);
    expect(isCurrent('/admin', '/admin')).toBe(true);
    expect(isCurrent('/admin/restaurants', '/admin')).toBe(false);
    expect(isCurrent('/admin/payouts', '/admin/payouts')).toBe(true);
  });
});
