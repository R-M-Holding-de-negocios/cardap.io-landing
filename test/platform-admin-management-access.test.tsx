// Acesso antecipado à Gestão no admin (tarefa G-T8 do repositório Anfc-Cardapios): o admin libera ou
// retira a Gestão de um restaurante fora do plano Pro, com motivo.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';
import { ManagementAccessStatus } from '@/components/platform-admin/RestaurantManagementAccess';

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('acesso antecipado à Gestão no admin', () => {
  it('o proxy do admin libera só as duas ações novas', () => {
    expect(platformAdminPathAllowed('POST', ['restaurants', 'r1', 'management-enable'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['restaurants', 'r1', 'management-disable'])).toBe(true);
    for (const [method, path] of [['GET', 'restaurants/r1/management-enable'], ['POST', 'restaurants/r1/management'], ['POST', 'restaurants/r1/management-reset'], ['DELETE', 'restaurants/r1/management-enable']] as const) {
      expect(platformAdminPathAllowed(method, path.split('/')), `${method} ${path}`).toBe(false);
    }
  });
  it('diz de onde vem o acesso e oferece a ação certa', () => {
    const none = text(renderToStaticMarkup(<ManagementAccessStatus management={{ earlyAccess: false, byPlan: false, available: false }} busy={false} onPick={() => {}} />));
    expect(none).toContain('Não liberada');
    expect(none).toContain('Liberar a Gestão');
    expect(none).not.toContain('Retirar');
    const early = text(renderToStaticMarkup(<ManagementAccessStatus management={{ earlyAccess: true, byPlan: false, available: true }} busy={false} onPick={() => {}} />));
    expect(early).toContain('Liberada por acesso antecipado');
    expect(early).toContain('Retirar o acesso antecipado');
    const plan = text(renderToStaticMarkup(<ManagementAccessStatus management={{ earlyAccess: false, byPlan: true, available: true }} busy={false} onPick={() => {}} />));
    expect(plan).toContain('Incluída no plano Pro');
    // No Pro, liberar serve para manter o acesso se o restaurante sair do plano.
    expect(plan).toContain('Liberar a Gestão');
    const both = text(renderToStaticMarkup(<ManagementAccessStatus management={{ earlyAccess: true, byPlan: true, available: true }} busy={false} onPick={() => {}} />));
    expect(both).toContain('Incluída no plano Pro');
    expect(both).toContain('Retirar o acesso antecipado');
  });
  it('aparece no detalhe do restaurante', () => {
    expect(readFileSync('src/components/platform-admin/RestaurantDetail.tsx', 'utf8')).toContain('<RestaurantManagementAccess id={id} management={restaurant.management}');
  });
});
