// LANC-T5: relato no chamado, erros registrados e auditoria com antes e depois.
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import AuditTable from '@/components/platform-admin/AuditTable';
import { ADMIN_GROUPS } from '@/components/platform-admin/AdminShell';
import ErrorList, { type ErrorRow } from '@/components/platform-admin/ErrorList';
import ReportDetail from '@/components/platform-admin/ReportDetail';
import { auditValueText } from '@/lib/platform-admin-lists';

const error: ErrorRow = { code: 'ERR-7K2M9Q', at: '2026-12-19T19:45:07.000Z', method: 'GET', route: '/api/tables', status: 503, area: 'Mesas', establishmentId: 'r1', restaurantName: 'Cantina', role: 'OWNER', errorType: 'TypeError', cause: 'x is not a function', frames: 'at run (src/visits.ts:10:5)', version: 'v1' };
const id = '3f2b8c1a-0d4e-4f6a-9b7c-1e2d3c4b5a69';

it('o erro mostra código, hora com segundos, restaurante e causa', () => {
  const html = renderToStaticMarkup(<ErrorList items={[error]} />);
  for (const text of ['ERR-7K2M9Q', '16:45:07', 'Cantina', 'Proprietário', 'GET /api/tables', 'x is not a function', 'src/visits.ts:10:5']) expect(html, text).toContain(text);
  expect(ADMIN_GROUPS.flatMap(([, links]) => links)).toContainEqual(['/admin/errors', 'Erros']);
});
it('o chamado mostra horário, tela, aparelho, prints pelo site e erros próximos', () => {
  const ticket = { occurredAt: '2026-12-19T19:40:00.000Z', screen: 'Tela preta', errorCode: 'ERR-7K2M9Q', context: { device: 'Celular', browser: 'Android', version: 'v1' }, evidence: [id, '../x'] };
  const html = renderToStaticMarkup(<ReportDetail ticket={ticket} errors={[error]} />);
  for (const text of ['19/12/2026, 16:40', 'Tela preta', 'Celular', `src="/api/platform-admin/support/evidence/${id}"`, 'GET /api/tables']) expect(html, text).toContain(text);
  expect(html).not.toContain('../x');
  expect(renderToStaticMarkup(<ReportDetail ticket={ticket} />)).toContain('Nenhum erro do servidor foi registrado');
  expect(renderToStaticMarkup(<ReportDetail ticket={{ category: 'DUVIDA' }} />)).toBe('');
});
it('a auditoria abre o antes e o depois, com segundos e identificações', () => {
  const html = renderToStaticMarkup(<AuditTable items={[{ id: 'ev-1', actorId: 'adm-1', actorEmail: 'a@example.com', actorKind: 'admin', action: 'affiliate_ended', entityType: 'affiliate', entityId: 'af-1', reason: 'Pediu para sair', createdAt: '2026-12-19T19:45:07.000Z', changes: [{ field: 'status', before: 'approved', after: 'ended' }] }]} />);
  for (const text of ['16:45:07', 'Administrador', 'Ver detalhes', 'Situação', 'Aprovado', 'Encerrado', 'af-1', 'adm-1', 'ev-1']) expect(html, text).toContain(text);
  expect(auditValueText('amountCents', 2000)).toMatch(/R\$\s20,00/);
  expect(auditValueText('held', false)).toBe('Não');
  expect(auditValueText('status', null)).toBe('Não havia');
});
