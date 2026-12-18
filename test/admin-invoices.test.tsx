// N-T1 (spec no repositório do SaaS: docs/superpowers/specs/2026-12-03-nota-mensalidade-design.md).
// A tela entrega a nota pronta para o João emitir no Emissor Nacional e registrar o número de volta.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import InvoiceTable, { type InvoiceRow, noteText, cancelNote } from '@/components/platform-admin/InvoiceTable';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';

const row = (extra: Partial<InvoiceRow> = {}): InvoiceRow => ({
  id: 'nota-1', status: 'pending', amountCents: 7900, paymentId: 'pay_1', createdAt: '2026-12-03T12:00:00.000Z',
  number: null, accessKey: null, pdfUrl: null, issuedAt: null, failReason: null, cancelDueAt: null,
  establishmentId: 'est-1', restaurantName: 'Cantina da Praça', legalName: 'CANTINA DA PRACA LTDA',
  cpfCnpj: '11222333000181', email: 'dona.ana@example.com', planName: 'Essencial',
  address: { cep: '44001000', street: 'Rua das Flores', number: '120', complement: 'Loja 2', district: 'Centro', city: 'Feira de Santana', state: 'BA' },
  description: 'Assinatura mensal da plataforma cardap.io, referente ao licenciamento de uso de software de cardápio digital e gestão de pedidos, disponibilizado em ambiente de nuvem. Plano: Essencial. Competência: 12/2026.', ...extra,
});
const fiscal = { serviceItem: '1.05', nationalCode: '01.05.01', nbs: null, issRetained: false };
const draw = (item: InvoiceRow) => renderToStaticMarkup(<InvoiceTable items={[item]} fiscal={fiscal} onIssued={() => {}} onCanceled={() => {}} />);

describe('notas da mensalidade na tela do admin', () => {
  it('mostra a nota a emitir com quem recebe, o valor e a descrição', () => {
    const html = draw(row());
    expect(html).toContain('Cantina da Praça');
    expect(html).toContain('R$ 79,00');
    expect(html).toContain('A emitir');
    expect(html).toContain('Registrar nota emitida');
  });

  it('o texto para copiar traz tudo o que o Emissor Nacional pede, em linhas', () => {
    const texto = noteText(row(), fiscal);
    for (const parte of ['11.222.333/0001-81', 'CANTINA DA PRACA LTDA', 'Rua das Flores, 120', 'Loja 2', 'Centro', 'Feira de Santana/BA', '44001-000', 'R$ 79,00', 'Assinatura mensal da plataforma cardap.io', 'Item da LC 116: 1.05', 'Código de tributação nacional: 01.05.01', 'NBS: a confirmar com a contadora', 'ISS retido: não']) {
      expect(texto, `falta "${parte}"`).toContain(parte);
    }
  });

  it('nota já emitida mostra o número e o link, e não oferece registrar de novo', () => {
    const html = draw(row({ status: 'issued', number: '2026/000123', pdfUrl: 'https://www.nfse.gov.br/nota/abc', issuedAt: '2026-12-03T13:00:00.000Z' }));
    expect(html).toContain('2026/000123');
    expect(html).toContain('https://www.nfse.gov.br/nota/abc');
    expect(html).not.toContain('Registrar nota emitida');
  });

  // 18/12/2026: a empresa é ME no Simples; o teto do MEI saiu. Nota emitida e estornada pede cancelamento.
  it('nota estornada depois de emitida mostra o prazo para cancelar e o botão de registrar', () => {
    const html = draw(row({ status: 'issued', number: '2026/77', issuedAt: '2026-12-31T23:30:00.000Z', cancelDueAt: '2027-01-05' }));
    expect(html).toContain('Cancelar no emissor até 05/01/2027');
    expect(html).toContain('Registrar cancelamento');
    expect(cancelNote('2027-01-05', new Date('2027-01-06T12:00:00-03:00')).late).toBe(true);
    expect(cancelNote('2027-01-05', new Date('2027-01-05T20:00:00-03:00')).late).toBe(false);
    expect(cancelNote('2027-01-05', new Date('2027-01-06T12:00:00-03:00')).text).toContain('prazo passou');
  });

  it('a tela não fala mais em teto do MEI e o site deixa a tela de Notas falar com o sistema', async () => {
    const { readFileSync } = await import('node:fs');
    const page = readFileSync('src/app/admin/(panel)/invoices/page.tsx', 'utf8'), table = readFileSync('src/components/platform-admin/InvoiceTable.tsx', 'utf8');
    expect(page + table).not.toMatch(/MEI|ceiling/i);
    expect(platformAdminPathAllowed('GET', ['invoices'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['invoices', 'nota-1', 'issued'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['invoices', 'nota-1', 'canceled'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['invoices', 'nota-1', 'delete'])).toBe(false);
  });
});