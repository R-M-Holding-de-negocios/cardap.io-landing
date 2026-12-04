import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import PayoutDueTable from '@/components/platform-admin/PayoutDueTable';

it('shows overdue commissions and the manual payout action',()=>{
 const html=renderToStaticMarkup(<PayoutDueTable items={[{affiliateId:'affiliate-1',email:'partner@example.com',availableCents:1160,oldestDueAt:'2020-01-08T12:00:00.000Z',payByAt:'2020-01-08T12:00:00.000Z'}]}/>);
 expect(html).toContain('partner@example.com');
 expect(html).toContain('R$');
 expect(html).toContain('11,60');
 expect(html).toContain('Prazo vencido');
 expect(html).toContain('Data limite');
 expect(html).toContain('Abrir afiliados');
});
