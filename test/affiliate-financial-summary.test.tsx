import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import PartnerFinancialSummary from '@/components/partner/PartnerFinancialSummary';

it('separates registered commission, balance and confirmed manual payments',()=>{
 const html=renderToStaticMarkup(<PartnerFinancialSummary earningsCents={2500} balanceCents={1000} availableCents={500} paidCents={1500}/>);
 expect(html).toContain('Comissões registradas');
 expect(html).toContain('Saldo após reservas');
 expect(html).toContain('Disponível para repasse');
 expect(html).toContain('Repasses pagos');
 expect(html).toContain('R$ 25,00');
 expect(html).toContain('R$ 15,00');
 expect(html).not.toContain('Pix automático');
});
