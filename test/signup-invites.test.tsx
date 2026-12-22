// Convite com teste grátis (CONV-T1). Spec no repositório do sistema: 2026-12-21-convite-teste-gratis-e-afiliados-design.md
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';
import { ADMIN_GROUPS } from '@/components/platform-admin/AdminShell';
import { auditActionLabel } from '@/lib/platform-admin-lists';
import { TRIAL_NOTICE, TrialNotice } from '@/components/public/TrialNotice';
import { trialInviteMessage, trialInviteText, trialInviteWhatsapp } from '@/lib/signup-invites';
import { InviteLink, InviteList, type SignupInvite } from '@/components/platform-admin/SignupInvites';

vi.mock('next/navigation', () => ({ usePathname: () => '/admin/invites' }));

it('o admin alcança só as rotas do convite, e o menu tem a tela', () => {
  expect(platformAdminPathAllowed('GET', ['signup-invites'])).toBe(true);
  expect(platformAdminPathAllowed('POST', ['signup-invites'])).toBe(true);
  expect(platformAdminPathAllowed('POST', ['signup-invites', 'i1', 'cancel'])).toBe(true);
  expect(platformAdminPathAllowed('POST', ['signup-invites', 'i1', 'delete'])).toBe(false);
  expect(platformAdminPathAllowed('GET', ['signup-invites', 'i1'])).toBe(false);
  expect(JSON.stringify(ADMIN_GROUPS)).toContain('/admin/invites');
  for (const action of ['signup_invite.created', 'signup_invite.canceled']) expect(auditActionLabel('signup_invite', action)).not.toBe(action);
});
it('mensagem e aviso do cadastro dizem dias, plano e preço', () => {
  const text = trialInviteMessage({ planId: 'essential', days: 90 }, 'https://mycardap.io/convite/abc');
  // Texto aprovado em 21/12/2026: não mudar sem nova aprovação.
  expect(text).toBe('Oi! Aqui é do cardap.io. Seu convite dá 90 dias grátis no plano Essencial, sem cartão. Depois fica R$ 89 por mês, e você pode parar antes sem pagar nada. Para começar: https://mycardap.io/convite/abc');
  expect(trialInviteWhatsapp(text)).toBe(`https://wa.me/?text=${encodeURIComponent(text)}`);
  expect(trialInviteText({ planId: 'pro', days: 1, priceCents: 12900 })).toEqual({ title: '1 dia grátis no plano Pro', line: 'Nada é cobrado agora. Depois do teste, R$ 129 por mês. Se não quiser continuar, é só não pagar.' });
});
it('aviso do teste grátis: aparece com convite ou promoção com dias, nunca sem teste', () => {
  // Texto aprovado em 22/12/2026: não mudar sem nova aprovação.
  expect(TRIAL_NOTICE).toBe('Durante o teste grátis, o sistema pode ter falhas. Mantenha outra forma de atender. Nossa responsabilidade é limitada, como explica a seção 12 dos Termos de Uso.');
  expect(renderToStaticMarkup(<TrialNotice days={90} />)).toContain(TRIAL_NOTICE);
  expect(renderToStaticMarkup(<TrialNotice days={0} />)).toBe('');
  expect(renderToStaticMarkup(<TrialNotice />)).toBe('');
});
it('a lista mostra a situação de cada convite; só o que aguarda pode ser cancelado', () => {
  const base = { planId: 'essential', trialDays: 90, createdAt: '2026-12-21T12:00:00.000Z', expiresAt: '2027-01-20T12:00:00.000Z', createdBy: 'a@example.com', usedAt: null, establishmentId: null, restaurantName: null, trialEndsAt: null };
  const items: SignupInvite[] = [{ ...base, id: '1', label: 'Pizzaria do Zé', status: 'waiting' }, { ...base, id: '2', label: 'Bar', status: 'expired' }, { ...base, id: '3', label: 'Café', status: 'canceled' },
    { ...base, id: '4', label: 'Cantina', status: 'used', usedAt: '2026-12-22T12:00:00.000Z', establishmentId: 'e1', restaurantName: 'Cantina Real', trialEndsAt: '2027-03-22T12:00:00.000Z' }];
  const html = renderToStaticMarkup(<InviteList items={items} busy={false} onCancel={() => {}} />);
  for (const part of ['Pizzaria do Zé', 'Aguardando', 'Vencido', 'Cancelado', 'Usado', 'Cantina Real', 'href="/admin/restaurants/e1"', '22/03/2027']) expect(html).toContain(part);
  expect(html.match(/Cancelar convite/g)).toHaveLength(1);
  expect(renderToStaticMarkup(<InviteList items={[]} busy={false} onCancel={() => {}} />)).toContain('Nenhum convite');
});
it('depois de criar, mostra o link, a mensagem editável e o WhatsApp', () => {
  const html = renderToStaticMarkup(<InviteLink link="https://mycardap.io/convite/abc" planId="essential" days={90} />);
  for (const part of ['https://mycardap.io/convite/abc', 'Copiar mensagem', 'Abrir no WhatsApp', '<textarea']) expect(html).toContain(part);
});
