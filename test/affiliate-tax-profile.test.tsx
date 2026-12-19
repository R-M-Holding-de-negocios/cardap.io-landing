// Prioridade 2, parte B: cadastro fiscal do afiliado no portal e conferência no admin.
// Spec no repositório do sistema: docs/superpowers/specs/2026-12-18-repasse-retencoes-design.md.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TaxProfileForm } from '@/components/partner/PartnerTaxProfile';
import AffiliateTaxReview from '@/components/platform-admin/AffiliateTaxReview';
import { affiliatePathAllowed } from '@/lib/affiliate-paths';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';
import { taxProfileStatus, type TaxProfile } from '@/lib/affiliate-tax-profile';

const pf: TaxProfile = { personType: 'PF', document: '529.982.247-25', legalName: 'Parceira da Silva', nit: '12056412545', taxRegime: '', municipalRegistration: '', filled: true, confirmed: false, confirmedAt: null };
const pj: TaxProfile = { ...pf, personType: 'PJ', document: '11.222.333/0001-81', legalName: 'Parceira LTDA', nit: '', taxRegime: 'mei' };
const portal = (profile: TaxProfile) => renderToStaticMarkup(<TaxProfileForm profile={profile} onSaved={() => {}} />);
const review = (profile: TaxProfile | null, status = 'approved') => renderToStaticMarkup(<AffiliateTaxReview affiliateId="aff-1" status={status} profile={profile} onSaved={() => {}} />);

describe('cadastro fiscal do afiliado', () => {
  it('o site deixa passar só as rotas novas', () => {
    expect(affiliatePathAllowed('GET', ['tax-profile'])).toBe(true);
    expect(affiliatePathAllowed('POST', ['tax-profile'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['affiliates', 'aff-1', 'tax-profile'])).toBe(true);
    expect(platformAdminPathAllowed('GET', ['affiliates', 'aff-1', 'tax-profile'])).toBe(false);
  });

  it('no portal, CPF pede nome e NIT/PIS, e CNPJ pede razão social e regime', () => {
    const cpf = portal(pf), cnpj = portal(pj);
    for (const text of ['Nome completo', 'NIT/PIS', '529.982.247-25', 'value="12056412545"']) expect(cpf).toContain(text);
    expect(cpf).not.toContain('Regime tributário');
    expect(cpf).toContain('NIT/PIS (opcional)'); // LANC-T6
    expect(cpf.match(/<input[^>]*value="12056412545"[^>]*>/)?.[0]).not.toContain('required');
    for (const text of ['Razão social', 'Regime tributário', 'MEI', 'Simples Nacional']) expect(cnpj).toContain(text);
    expect(cnpj).not.toContain('NIT/PIS');
  });

  it('diz em que pé está, e que sem isso não há repasse', () => {
    expect(taxProfileStatus({ ...pf, filled: false })).toBe('Falta preencher');
    expect(taxProfileStatus(pf)).toBe('Em conferência');
    expect(taxProfileStatus({ ...pf, confirmed: true })).toBe('Conferido');
    expect(portal({ ...pf, filled: false })).toContain('primeiro repasse');
    expect(portal({ ...pf, personType: null, document: null })).toContain('contato@mycardap.io');
  });

  it('no admin, o botão confirma os dados; MEI exige conferir a atividade', () => {
    expect(review(pf)).toContain('Confirmar cadastro fiscal');
    expect(review(pf)).not.toContain('atividade');
    expect(review(pj)).toContain('atividade');
    expect(review(pf, 'pending')).not.toContain('Confirmar cadastro fiscal');
    expect(review({ ...pf, confirmed: true, confirmedAt: '2026-12-18T12:00:00.000Z' })).toContain('18/12/2026');
  });

  it('as duas telas usam os blocos, e o botão de repasse respeita a conferência', () => {
    expect(readFileSync('src/app/partner/login/page.tsx', 'utf8')).toContain('<PartnerTaxProfile');
    const admin = readFileSync('src/app/admin/(panel)/affiliates/page.tsx', 'utf8');
    expect(admin).toContain('<AffiliateTaxReview key=');
    expect(admin).toContain('!detail.taxProfile?.confirmed');
  });
});
