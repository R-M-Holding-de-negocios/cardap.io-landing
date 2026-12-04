import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import AffiliateAccessTools from '@/components/platform-admin/AffiliateAccessTools';
import PartnerResetForm from '@/components/partner/PartnerResetForm';
import PartnerPasswordChange from '@/components/partner/PartnerPasswordChange';

it('requires deliberate Pix-key reveal and identity check before issuing recovery',()=>{
 const html=renderToStaticMarkup(<AffiliateAccessTools affiliateId="partner-1"/>);
 expect(html).toContain('Conferir chave Pix');expect(html).toContain('Gerar recuperação de acesso');expect(html).not.toContain('pix-private');
});
it('offers password reset and authenticated change with clear fields',()=>{
 const reset=renderToStaticMarkup(<PartnerResetForm token="test-token"/>);
 expect(reset).toContain('Nova senha');expect(reset).toContain('Confirmar senha');
 const change=renderToStaticMarkup(<PartnerPasswordChange onChanged={()=>{}}/>);
 expect(change).toContain('Senha atual');expect(change).toContain('Nova senha');
});
