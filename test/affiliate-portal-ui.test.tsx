import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import PartnerPortalPage from '@/app/partner/login/page';

vi.mock('@/components/public/Navbar',()=>({default:()=>null}));
vi.mock('@/components/public/Footer',()=>({default:()=>null}));

it('does not show fabricated earnings or restaurant data before authentication',()=>{
 const html=renderToStaticMarkup(<PartnerPortalPage/>);
 expect(html).toContain('Portal do afiliado');
 expect(html).toContain('Carregando');
 expect(html).not.toContain('PARCEIRO25');
 expect(html).not.toContain('R$ 349,65');
 expect(html).not.toContain('Hamburgueria Veloz Angus');
});
