import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import AffiliateTable from '@/components/platform-admin/AffiliateTable';
import PayoutTable from '@/components/platform-admin/PayoutTable';
import ReferralRiskNotice from '@/components/platform-admin/ReferralRiskNotice';

it('identifies candidate status and presents review without exposing Pix key',()=>{
 const html=renderToStaticMarkup(<AffiliateTable items={[{id:'partner-1',fullName:'Ana Parceira',email:'ana@example.com',code:'ABCDEF123456',status:'pending',createdAt:'2026-11-19T00:00:00.000Z',restaurantCount:0}]} onSelect={()=>{}}/>);
 expect(html).toContain('Ana Parceira');expect(html).toContain('Pendente');expect(html).toContain('Revisar');expect(html).not.toContain('Chave Pix');
});
it('warns about matching phone before referral approval',()=>{
 const html=renderToStaticMarkup(<ReferralRiskNotice flags={['same_phone']}/>);
 expect(html).toContain('Telefone do proprietário coincide');
});

it('distinguishes approved and paid manual payouts',()=>{
 const html=renderToStaticMarkup(<PayoutTable items={[{id:'pay-1',affiliateId:'partner-1',email:'ana@example.com',amountCents:2500,period:'2026-11',status:'approved',approvedAt:'2026-11-19T00:00:00.000Z',paidAt:null,reference:null}]} onSelect={()=>{}} onCancel={()=>{}} onTransfer={()=>{}} onCheck={()=>{}}/>);
 expect(html).toContain('Aprovado');expect(html).toContain('Registrar Pix realizado');expect(html).toContain('Cancelar reserva');expect(html).toContain('R$ 25,00');
});
