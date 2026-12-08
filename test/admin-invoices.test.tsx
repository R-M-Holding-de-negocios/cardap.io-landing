// N-T1 (spec no repositório do SaaS: docs/superpowers/specs/2026-12-03-nota-mensalidade-design.md).
// A tela entrega a nota pronta para o João emitir no Emissor Nacional e registrar o número de volta.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import InvoiceTable, { type InvoiceRow, noteText, ceilingNote } from '@/components/platform-admin/InvoiceTable';

const row = (extra: Partial<InvoiceRow> = {}): InvoiceRow => ({
  id: 'nota-1', status: 'pending', amountCents: 7900, paymentId: 'pay_1', createdAt: '2026-12-03T12:00:00.000Z',
  number: null, accessKey: null, pdfUrl: null, issuedAt: null, failReason: null,
  establishmentId: 'est-1', restaurantName: 'Cantina da Praça', legalName: 'CANTINA DA PRACA LTDA',
  cpfCnpj: '11222333000181', email: 'dona.ana@example.com', planName: 'Essencial',
  address: { cep: '44001000', street: 'Rua das Flores', number: '120', complement: 'Loja 2', district: 'Centro', city: 'Feira de Santana', state: 'BA' },
  description: 'Assinatura mensal do sistema cardap.io — plano Essencial, competência 12/2026', ...extra,
});
const draw = (item: InvoiceRow) => renderToStaticMarkup(<InvoiceTable items={[item]} onIssued={() => {}} />);

describe('notas da mensalidade na tela do admin', () => {
  it('mostra a nota a emitir com quem recebe, o valor e a descrição', () => {
    const html = draw(row());
    expect(html).toContain('Cantina da Praça');
    expect(html).toContain('R$ 79,00');
    expect(html).toContain('A emitir');
    expect(html).toContain('Registrar nota emitida');
  });

  it('o texto para copiar traz tudo o que o Emissor Nacional pede, em linhas', () => {
    const texto = noteText(row());
    for (const parte of ['11.222.333/0001-81', 'CANTINA DA PRACA LTDA', 'Rua das Flores, 120', 'Loja 2', 'Centro', 'Feira de Santana/BA', '44001-000', 'R$ 79,00', 'Assinatura mensal do sistema cardap.io']) {
      expect(texto, `falta "${parte}"`).toContain(parte);
    }
  });

  it('nota já emitida mostra o número e o link, e não oferece registrar de novo', () => {
    const html = draw(row({ status: 'issued', number: '2026/000123', pdfUrl: 'https://www.nfse.gov.br/nota/abc', issuedAt: '2026-12-03T13:00:00.000Z' }));
    expect(html).toContain('2026/000123');
    expect(html).toContain('https://www.nfse.gov.br/nota/abc');
    expect(html).not.toContain('Registrar nota emitida');
  });

  // Contador pedido pelo João em 03/12: ele é MEI, e o teto é R$ 81.000 por ano.
  it('o contador do teto fala em dinheiro, e avisa quando aperta', () => {
    expect(ceilingNote(1_000_00, 8_100_000).text).toContain('R$ 1.000,00 de R$ 81.000,00');
    expect(ceilingNote(1_000_00, 8_100_000).level).toBe('ok');
    expect(ceilingNote(6_600_000, 8_100_000).level).toBe('warn');
    expect(ceilingNote(8_200_000, 8_100_000).level).toBe('over');
    expect(ceilingNote(8_200_000, 8_100_000).text).toContain('passou');
  });
});
