// Encerrar a participação do afiliado. Spec no repositório do SaaS: docs/superpowers/specs/2026-12-18-encerrar-afiliado-design.md.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AffiliateStatusActions, { EndParticipationNotice, canPayAffiliate } from '@/components/platform-admin/AffiliateStatusActions';
import AffiliateTaxReview from '@/components/platform-admin/AffiliateTaxReview';
import { AFFILIATE_STATUS_LABELS, auditActionLabel } from '@/lib/platform-admin-lists';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';

const plain = (html: string) => html.replace(/\u00a0/g, ' ').replace(/<!-- -->/g, '');
const actions = (status: string) => renderToStaticMarkup(<AffiliateStatusActions id="a1" status={status} onChoose={() => {}} />);
const notice = (balanceCents: number, restaurants = 2) => plain(renderToStaticMarkup(<EndParticipationNotice balanceCents={balanceCents} qualifiedRestaurantCount={restaurants} minimumRestaurantCount={2} />));

describe('encerrar a participação do afiliado', () => {
  it('o botão aparece para aprovado e suspenso', () => {
    for (const status of ['approved', 'suspended']) expect(actions(status), status).toContain('Encerrar participação');
    for (const status of ['pending', 'rejected', 'ended']) expect(actions(status), status).not.toContain('Encerrar participação');
    expect(actions('ended')).not.toContain('Reativar');
    expect(actions('suspended')).toContain('Reativar'); expect(actions('approved')).toContain('Suspender'); expect(actions('pending')).toContain('Rejeitar');
  });
  it('LANC-T2: se a regra quita no encerramento, o aviso não diz que o valor fica preso', () => {
    const html = plain(renderToStaticMarkup(<EndParticipationNotice balanceCents={1740} qualifiedRestaurantCount={1} minimumRestaurantCount={2} settleOnEnd />));
    expect(html).toContain('recebe o saldo mesmo sem 2 restaurantes'); expect(html).not.toContain('não é liberado');
    expect(notice(1740, 1)).toContain('não é liberado');
  });
  it('o aviso diz quanto falta pagar e que não volta atrás', () => {
    expect(notice(30000)).toContain('R$ 300,00'); expect(notice(30000)).toContain('Não dá para desfazer');
    expect(notice(0)).toContain('Não há valor a pagar'); expect(notice(-500)).toContain('Não há valor a pagar');
  });
  it('sem dois restaurantes, avisa que o valor não será liberado', () => {
    expect(notice(10000, 1)).toContain('2 restaurantes'); expect(notice(10000, 2)).not.toContain('2 restaurantes');
  });
  it('encerrado recebe repasse e tem cadastro fiscal; suspenso não recebe', () => {
    expect(['approved', 'ended', 'suspended', 'pending'].map(canPayAffiliate)).toEqual([true, true, false, false]);
    const profile = { personType: 'PF', document: '529.982.247-25', legalName: '', nit: '', taxRegime: '', municipalRegistration: '', filled: false, confirmed: false, confirmedAt: null } as any;
    expect(renderToStaticMarkup(<AffiliateTaxReview affiliateId="a1" status="ended" profile={profile} onSaved={() => {}} />)).toContain('Cadastro fiscal');
  });
  it('textos e rota', () => {
    expect(AFFILIATE_STATUS_LABELS.ended).toBe('Encerrado');
    expect(auditActionLabel('affiliate', 'affiliate_ended')).toBe('Encerrou a participação do afiliado');
    expect(platformAdminPathAllowed('POST', ['affiliates', 'a1', 'end'])).toBe(true);
    expect(platformAdminPathAllowed('GET', ['affiliates', 'a1', 'end'])).toBe(false);
  });
});
