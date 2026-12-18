import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import PartnerApplicationConfirmation from '@/components/public/PartnerApplicationConfirmation';

it('confirms a pending application without pretending the affiliate is active', () => {
  const html = renderToStaticMarkup(<PartnerApplicationConfirmation applicationId="partner-application-123" />);
  expect(html).toContain('Candidatura recebida');
  expect(html).toContain('em análise');
  expect(html).toContain('partner-application-123');
  expect(html).not.toContain('/r/');
  expect(html).not.toContain('Parceiro Oficial Ativo');
});

it('says where to sign in after approval', () => {
  const html = renderToStaticMarkup(<PartnerApplicationConfirmation applicationId="partner-application-123" />);
  expect(html).toContain('href="/partner/login"');
  expect(html).toContain('mycardap.io/partner/login');
  expect(html).toContain('e-mail');
});
