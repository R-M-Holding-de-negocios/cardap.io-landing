// A lista fechada do proxy (`platform-admin-paths.ts`) é a porta por onde o admin alcança a API.
// Rota nova na API + botão novo na tela, sem a entrada aqui, dá "Rota não encontrada" — foi o que
// aconteceu com o Enviar Pix em 02/12/2026, e só apareceu quando o João clicou.
// Este teste lê as ações que as telas realmente disparam e confere uma a uma contra a lista.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';

describe('porta do admin para a API', () => {
  it('deixa passar o envio do repasse por Pix', () => {
    expect(platformAdminPathAllowed('POST', ['payouts', 'repasse-1', 'transfer'])).toBe(true);
  });

  it('deixa passar as ações antigas de repasse', () => {
    for (const action of ['paid', 'cancel']) expect(platformAdminPathAllowed('POST', ['payouts', 'repasse-1', action]), action).toBe(true);
  });

  it('cada ação que a tela de repasses dispara está na lista', () => {
    // As ações saem do próprio código da página, então uma ação nova entra neste teste sozinha.
    const page = readFileSync('src/app/admin/(panel)/payouts/page.tsx', 'utf8');
    const actions = [...page.matchAll(/action:'([a-z-]+)'/g)].map(match => match[1]);
    expect(actions.length).toBeGreaterThan(0);
    for (const action of new Set(actions)) expect(platformAdminPathAllowed('POST', ['payouts', 'repasse-1', action]), action).toBe(true);
  });

  it('continua recusando o que não está na lista e caminho com travessia', () => {
    expect(platformAdminPathAllowed('POST', ['payouts', 'repasse-1', 'apagar'])).toBe(false);
    expect(platformAdminPathAllowed('GET', ['payouts', 'repasse-1', 'transfer'])).toBe(false);
    expect(platformAdminPathAllowed('POST', ['payouts', '..', 'transfer'])).toBe(false);
  });
});
