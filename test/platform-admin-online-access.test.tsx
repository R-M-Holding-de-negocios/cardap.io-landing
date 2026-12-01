// Acesso antecipado ao cardápio online no admin (tarefa D-T7 do repositório Anfc-Cardapios): o admin
// libera ou retira o cardápio online de um restaurante fora do plano Pro, com motivo.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';
import { EarlyAccessStatus, ONLINE_ACCESS } from '@/components/platform-admin/RestaurantManagementAccess';

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('acesso antecipado ao cardápio online no admin', () => {
  it('o proxy do admin libera só as duas ações novas', () => {
    expect(platformAdminPathAllowed('POST', ['restaurants', 'r1', 'online-enable'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['restaurants', 'r1', 'online-disable'])).toBe(true);
    for (const [method, path] of [['GET', 'restaurants/r1/online-enable'], ['POST', 'restaurants/r1/online'], ['POST', 'restaurants/r1/online-reset'], ['DELETE', 'restaurants/r1/online-disable']] as const) {
      expect(platformAdminPathAllowed(method, path.split('/')), `${method} ${path}`).toBe(false);
    }
  });
  it('diz de onde vem o acesso e oferece a ação certa', () => {
    const none = text(renderToStaticMarkup(<EarlyAccessStatus feature={ONLINE_ACCESS} access={{ earlyAccess: false, byPlan: false, available: false }} busy={false} onPick={() => {}} />));
    expect(none).toContain('Não liberado');
    expect(none).toContain('Liberar o cardápio online');
    expect(none).not.toContain('Retirar');
    const early = text(renderToStaticMarkup(<EarlyAccessStatus feature={ONLINE_ACCESS} access={{ earlyAccess: true, byPlan: false, available: true }} busy={false} onPick={() => {}} />));
    expect(early).toContain('Liberado por acesso antecipado');
    expect(early).toContain('Retirar o acesso antecipado');
    const plan = text(renderToStaticMarkup(<EarlyAccessStatus feature={ONLINE_ACCESS} access={{ earlyAccess: false, byPlan: true, available: true }} busy={false} onPick={() => {}} />));
    expect(plan).toContain('Incluído no plano Pro');
  });
  it('aparece no detalhe do restaurante, abaixo da Gestão', () => {
    const detail = readFileSync('src/components/platform-admin/RestaurantDetail.tsx', 'utf8');
    expect(detail).toContain('<RestaurantManagementAccess id={id} management={restaurant.management}');
    expect(detail).toContain('<RestaurantOnlineAccess id={id} online={restaurant.online}');
  });
});
