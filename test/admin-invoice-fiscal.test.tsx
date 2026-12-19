// LANC-T1: importar XML, situação fiscal e planilha do mês na tela de Notas.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import InvoiceFiscal, { XmlImport } from '@/components/platform-admin/InvoiceFiscal';
import MonthlyExports, { exportUrl } from '@/components/platform-admin/MonthlyExports';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';
import { auditActionLabel } from '@/lib/platform-admin-lists';

const base = { id: 'n1', status: 'issued', fiscalStatus: null, hasXml: false, events: [] };
const draw = (extra = {}) => renderToStaticMarkup(<InvoiceFiscal item={{ ...base, ...extra }} onSaved={() => {}} />);
describe('notas: parte fiscal', () => {
  it('nota emitida mostra a situação e o histórico em português', () => {
    const html = draw({ fiscalStatus: 'under_review', events: [{ status: 'under_review', protocol: 'PROC-9', note: 'Fora do prazo', createdAt: '2027-01-06T12:00:00Z' }] });
    expect(html).toContain('Em análise fiscal'); expect(html).toContain('PROC-9'); expect(html).toContain('Fora do prazo');
    expect(html).toContain('continua valendo');
  });
  it('cancelada não oferece mudar a situação', () => {
    expect(draw({ status: 'canceled', fiscalStatus: 'canceled' })).not.toContain('Registrar situação');
  });
  it('o arquivo é XML e a tela diz o que é conferido', () => {
    const html = renderToStaticMarkup(<XmlImport id="n1" onSaved={() => {}} />);
    expect(html).toContain('type="file"'); expect(html).toContain('.xml'); expect(html).toContain('prestador, tomador, valor e chave');
  });
  it('planilha do mês leva o mês no endereço', () => {
    expect(exportUrl('subscriptions', '2026-12')).toBe('/api/platform-admin/exports/subscriptions?month=2026-12');
    const html = renderToStaticMarkup(<MonthlyExports />);
    expect(html).toContain('Assinaturas'); expect(html).toContain('Afiliados'); expect(html).toContain('CPF');
  });
  it('rotas e auditoria', () => {
    for (const path of [['invoices', 'n1', 'xml'], ['invoices', 'n1', 'fiscal']]) { expect(platformAdminPathAllowed('POST', path)).toBe(true); expect(platformAdminPathAllowed('GET', path)).toBe(false); }
    for (const path of [['exports', 'subscriptions'], ['exports', 'affiliates']]) { expect(platformAdminPathAllowed('GET', path)).toBe(true); expect(platformAdminPathAllowed('POST', path)).toBe(false); }
    expect(platformAdminPathAllowed('GET', ['exports', 'users'])).toBe(false);
    expect(auditActionLabel('service_invoice', 'service_invoice_xml')).toBe('Importou o XML da nota');
    expect(auditActionLabel('platform_admin', 'platform_admin_added')).toBe('Cadastrou um administrador');
    expect(auditActionLabel('export', 'export_downloaded')).toBe('Baixou a planilha do mês');
  });
});
