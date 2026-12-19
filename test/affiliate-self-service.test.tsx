// LANC-T1: revisão da indicação, motivo da liberação e troca da chave Pix no portal e no admin.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PayoutEligibilityNotice from '@/components/partner/PayoutEligibilityNotice';
import PartnerRestaurants, { type PartnerRestaurant } from '@/components/partner/PartnerRestaurants';
import { PixKeyForm } from '@/components/partner/PartnerPixKey';
import AffiliatePixReview from '@/components/platform-admin/AffiliatePixReview';
import ReferralReview from '@/components/platform-admin/ReferralReview';
import ReferralRiskNotice from '@/components/platform-admin/ReferralRiskNotice';
import AttentionQueue, { type AttentionData } from '@/components/platform-admin/AttentionQueue';
import { affiliatePathAllowed } from '@/lib/affiliate-paths';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';
import { auditActionLabel } from '@/lib/platform-admin-lists';

const restaurant = (extra: Partial<PartnerRestaurant> = {}): PartnerRestaurant => ({ id: 'r1', name: 'Cantina', status: 'Ativo', referredAt: '2026-12-01T12:00:00Z', earningsCents: 1740, reviewStatus: 'approved', reviewNote: null, appealOpen: false, ...extra });
const render = (element: React.ReactElement) => renderToStaticMarkup(element);

describe('motivo da liberação', () => {
  const notice = (payoutUnlock: 'minimum' | 'first_paid' | 'ended' | 'max_wait' | null, count = 1) => render(<PayoutEligibilityNotice qualifiedRestaurantCount={count} minimumRestaurantCount={2} payoutUnlock={payoutUnlock} />);
  it('sem liberação, diz o que falta', () => {
    expect(notice(null)).toContain('aguardam a segunda indicação válida');
    expect(notice(null, 0)).toContain('0 de 2');
  });
  it('liberado com um restaurante só, diz por quê', () => {
    expect(notice('first_paid')).toContain('já recebeu o primeiro repasse');
    expect(notice('max_wait')).toContain('prazo máximo de espera');
    expect(notice('ended')).toContain('participação foi encerrada');
    expect(notice('first_paid')).not.toContain('aguardam');
  });
});

describe('restaurantes no portal', () => {
  it('mostra a situação da revisão e o recado da equipe', () => {
    const html = render(<PartnerRestaurants items={[restaurant({ reviewStatus: 'rejected', reviewNote: 'Precisamos confirmar o dono.' })]} onChanged={() => {}} />);
    expect(html).toContain('Rejeitada'); expect(html).toContain('Precisamos confirmar o dono.'); expect(html).toContain('Pedir revisão');
  });
  it('aprovada não tem botão de revisão; com pedido aberto mostra que está em andamento', () => {
    expect(render(<PartnerRestaurants items={[restaurant()]} onChanged={() => {}} />)).not.toContain('Pedir revisão');
    const open = render(<PartnerRestaurants items={[restaurant({ reviewStatus: 'pending', appealOpen: true })]} onChanged={() => {}} />);
    expect(open).toContain('Pedido de revisão em andamento'); expect(open).not.toContain('>Pedir revisão<');
  });
  it('situação da assinatura em português', () => {
    const html = render(<PartnerRestaurants items={[restaurant({ status: 'trialing' }), restaurant({ id: 'r2', status: 'active' })]} onChanged={() => {}} />);
    expect(html).toContain('Em teste grátis'); expect(html).toContain('>Ativa<'); expect(html).not.toContain('trialing');
  });
  it('depois de aprovada, o pedido aberto não aparece mais como em andamento', () => {
    expect(render(<PartnerRestaurants items={[restaurant({ appealOpen: true })]} onChanged={() => {}} />)).not.toContain('em andamento');
  });
  it('o botão de revisão fica em linha própria, sem colar na situação', () => {
    expect(render(<PartnerRestaurants items={[restaurant({ reviewStatus: 'pending' })]} onChanged={() => {}} />)).toMatch(/class="block [^"]*">Pedir revisão</);
  });
});

describe('chave Pix', () => {
  it('portal mostra a chave mascarada, pede a senha e avisa da conferência', () => {
    const html = render(<PixKeyForm pix={{ masked: 'a•••@e•••.com', type: 'EMAIL', pending: true, changedAt: '2026-12-19T12:00:00Z' }} onSaved={() => {}} />);
    expect(html).toContain('a•••@e•••.com'); expect(html).toContain('type="password"'); expect(html).toContain('conferindo o titular');
  });
  it('admin só vê o botão de confirmar quando houve troca', () => {
    const pix = { masked: '•••1234', type: 'CPF', pending: false, changedAt: null };
    expect(render(<AffiliatePixReview pix={pix} onConfirm={() => {}} />)).toBe('');
    expect(render(<AffiliatePixReview pix={{ ...pix, pending: true, changedAt: '2026-12-19T12:00:00Z' }} onConfirm={() => {}} />)).toContain('Conferi o titular');
  });
});

describe('admin', () => {
  it('a indicação já decidida pode ser revista', () => {
    const buttons = (reviewStatus: string) => render(<ReferralReview id="r1" reviewStatus={reviewStatus} onChoose={() => {}} />);
    expect(buttons('pending')).toContain('Aprovar indicação'); expect(buttons('pending')).toContain('Rejeitar');
    expect(buttons('approved')).not.toContain('Aprovar indicação'); expect(buttons('approved')).toContain('Rever e rejeitar');
    expect(buttons('rejected')).toContain('Rever e aprovar');
  });
  it('avisa quando dois restaurantes são da mesma empresa', () => {
    expect(render(<ReferralRiskNotice flags={['same_company_twice']} />)).toContain('mesma empresa');
  });
  it('a fila de atenção mostra o recurso atrasado', () => {
    const counts = { open_tickets: 0, payouts_due: 0, payouts_awaiting_transfer: 0, appeals_late: 2 } as unknown as AttentionData['counts'];
    const html = render(<AttentionQueue data={{ counts, items: {} as AttentionData['items'] }} />);
    expect(html).toContain('/admin/support?kind=appeals'); expect(html).toContain('5 dias úteis');
  });
  it('rotas novas passam no proxy, cada uma no seu método', () => {
    expect(affiliatePathAllowed('GET', ['pix-key']) && affiliatePathAllowed('POST', ['pix-key']) && affiliatePathAllowed('POST', ['appeals'])).toBe(true);
    expect(affiliatePathAllowed('GET', ['appeals'])).toBe(false);
    expect(platformAdminPathAllowed('POST', ['affiliates', 'a1', 'pix-key-confirm'])).toBe(true);
    expect(platformAdminPathAllowed('GET', ['affiliates', 'a1', 'pix-key-confirm'])).toBe(false);
  });
  it('auditoria em português', () => {
    expect(auditActionLabel('affiliate', 'affiliate_pix_key_changed')).toBe('Afiliado trocou a chave Pix');
    expect(auditActionLabel('affiliate', 'affiliate_pix_key_confirmed')).toBe('Confirmou o titular da chave Pix nova');
  });
});
