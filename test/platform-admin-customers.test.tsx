// F3-T36: o admin busca a conta de um cliente pelo e-mail e a suspende ou reativa.
import { existsSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CustomerAccountView, SUSPENSION_REASONS, type AdminCustomer } from '../src/components/platform-admin/CustomerAccounts';
import { ADMIN_GROUPS } from '../src/components/platform-admin/AdminShell';
import { platformAdminPathAllowed } from '../src/lib/platform-admin-paths';
import { ENTITY_LABELS, auditActionLabel } from '../src/lib/platform-admin-lists';

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ');
const noop = () => {};
const customer = (patch: Partial<AdminCustomer> = {}): AdminCustomer => ({ id: 'c1', email: 'maria@gmail.com', createdAt: '2026-10-01T12:00:00.000Z', lastSeenAt: '2026-12-10T12:00:00.000Z', ordersCount: 3, status: 'active', suspension: null, ...patch });
const view = (c: AdminCustomer | null, patch: Record<string, unknown> = {}) => renderToStaticMarkup(<CustomerAccountView customer={c} searched busy={false} error={null} form={null} onForm={noop} onSubmit={noop} onReactivate={noop} onResend={noop} {...patch as object} />);

describe('clientes no painel do administrador', () => {
  it('a lista de motivos é a do sistema, com texto em português', () => {
    expect(Object.keys(SUSPENSION_REASONS)).toEqual(['misuse', 'security', 'authority', 'underage']);
    expect(SUSPENSION_REASONS.underage).toContain('Menor de 18');
  });
  it('mostra e-mail, datas, pedidos e situação, sem endereço nem celular', () => {
    const plain = text(view(customer()));
    for (const expected of ['maria@gmail.com', '01/10/2026', '3 pedidos', 'Ativa', 'Suspender']) expect(plain, expected).toContain(expected);
    expect(plain).not.toContain('Reativar');
  });
  it('conta suspensa mostra o motivo, a nota interna e o botão de reativar; e-mail que falhou pede reenvio', () => {
    const suspended = customer({ status: 'suspended', suspension: { at: '2026-12-11T10:00:00.000Z', reason: 'misuse', note: 'trote na loja X', emailSent: false } });
    const plain = text(view(suspended));
    expect(plain).toContain('Suspensa');
    expect(plain).toContain('trote na loja X');
    expect(plain).toContain('E-mail não enviado');
    expect(plain).toContain('Reenviar e-mail');
    expect(plain).toContain('Reativar');
    expect(plain).not.toMatch(/Suspender(?! )/);
    expect(text(view(customer({ status: 'suspended', suspension: { at: '2026-12-11T10:00:00.000Z', reason: 'security', note: null, emailSent: true } })))).not.toContain('Reenviar e-mail');
  });
  it('o formulário de suspensão tem os quatro motivos, a nota e a confirmação', () => {
    const html = view(customer(), { form: { reason: 'misuse', note: '' } }), plain = text(html);
    for (const label of Object.values(SUSPENSION_REASONS)) expect(plain).toContain(label);
    expect(html).toContain('maxLength="500"');
    expect(plain).toContain('A nota fica só aqui e não vai no e-mail');
    expect(plain).toContain('Confirmar suspensão');
  });
  it('sem resultado, avisa', () => {
    expect(text(view(null))).toContain('Nenhuma conta de cliente com este e-mail');
  });
  it('menu, página, proxy e auditoria', () => {
    expect(ADMIN_GROUPS.flatMap(([, links]) => links).some(([href, label]) => href === '/admin/customers' && label === 'Clientes')).toBe(true);
    expect(existsSync('src/app/admin/(panel)/customers/page.tsx')).toBe(true);
    expect(platformAdminPathAllowed('GET', ['customers'])).toBe(true);
    for (const action of ['suspend', 'reactivate', 'suspension-email']) expect(platformAdminPathAllowed('POST', ['customers', 'c1', action]), action).toBe(true);
    for (const [method, path] of [['DELETE', ['customers', 'c1']], ['POST', ['customers', 'c1', 'erase']], ['GET', ['customers', 'c1']], ['PUT', ['customers']]] as const) expect(platformAdminPathAllowed(method, [...path]), `${method} ${path}`).toBe(false);
    expect(ENTITY_LABELS.customer).toBe('Cliente');
    expect(auditActionLabel('customer', 'customer.suspend')).toBe('Suspendeu a conta do cliente');
    expect(auditActionLabel('customer', 'customer.reactivate')).toBe('Reativou a conta do cliente');
  });
});
