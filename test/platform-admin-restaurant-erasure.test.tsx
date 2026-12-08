// F3-T29 (segunda parte): bloco "Exclusão dos dados" na ficha do restaurante no admin.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { erasureLines, type ErasureData } from '@/components/platform-admin/RestaurantErasure';
import { auditActionLabel, labelOf } from '@/lib/platform-admin-lists';
import { SUBSCRIPTION_LABELS as LABELS } from '@/lib/platform-admin-restaurants';

const base: ErasureData = { reason: 'canceled', accessEndedAt: '2026-09-01T12:00:00.000Z', eraseAt: '2026-11-30T12:00:00.000Z', warned30At: null, warned7At: null, hold: null, erasingAt: null, erasedAt: null, recordsUntil: null, purgedAt: null, lastError: null };

describe('exclusão dos dados no admin', () => {
  it('prevista, com avisos, segura, apagada', () => {
    expect(erasureLines(base)).toEqual(['Assinatura cancelada desde 01/09/2026.', 'Os dados serão apagados a partir de 30/11/2026.', 'Nenhum aviso mandado ainda.']);
    expect(erasureLines({ ...base, warned30At: '2026-10-31T12:00:00.000Z', warned7At: '2026-11-23T12:00:00.000Z' }))
      .toEqual(['Assinatura cancelada desde 01/09/2026.', 'Os dados serão apagados em 30/11/2026.', 'Aviso por e-mail mandado: 30 dias antes (31/10/2026) e 7 dias antes (23/11/2026).']);
    expect(erasureLines({ ...base, reason: 'never_paid', hold: { reason: 'Processo na justiça', at: '2026-11-20T12:00:00.000Z', by: 'joao@example.com' } })[1])
      .toBe('Exclusão segura por joao@example.com em 20/11/2026: Processo na justiça');
    expect(erasureLines({ ...base, erasedAt: '2026-12-01T12:00:00.000Z', recordsUntil: '2031-09-02T12:00:00.000Z' }))
      .toEqual(['Dados apagados em 01/12/2026.', 'Cobrança, quem contratou e aceite dos Termos ficam até 02/09/2031.']);
    expect(erasureLines({ ...base, lastError: 'asaas_http_503' }).at(-1)).toContain('tenta de novo');
  });
  it('situação e auditoria em português; o bloco está na ficha', () => {
    expect(labelOf(LABELS, 'erased')).toBe('Dados apagados');
    expect(auditActionLabel('restaurant', 'restaurant.erasure_hold')).toBe('Segurou a exclusão dos dados');
    expect(readFileSync('src/components/platform-admin/RestaurantDetail.tsx', 'utf8')).toContain('<RestaurantErasure id={id} />');
  });
});
