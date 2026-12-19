import { describe, expect, it } from 'vitest';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';

describe('rotas administrativas expostas pela landing', () => {
  it('permite apenas consultas e ações previstas no painel', () => {
    expect(platformAdminPathAllowed('GET', ['overview'])).toBe(true);
    expect(platformAdminPathAllowed('GET', ['payouts', 'due'])).toBe(true);
    expect(platformAdminPathAllowed('GET', ['errors'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['errors'])).toBe(false);
    expect(platformAdminPathAllowed('GET', ['support', 'evidence', '3f2b8c1a-0d4e-4f6a-9b7c-1e2d3c4b5a69'])).toBe(true);
    expect(platformAdminPathAllowed('GET', ['support', 'evidence', 'outro'])).toBe(false);
    expect(platformAdminPathAllowed('GET', ['support', 'TKT-1', 'evidence'])).toBe(false);
    expect(platformAdminPathAllowed('POST', ['restaurants', 'rest-1', 'suspend'])).toBe(true);
    expect(platformAdminPathAllowed('GET', ['restaurants', 'rest-1', 'erasure'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['restaurants', 'rest-1', 'erasure-hold'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['restaurants', 'rest-1', 'erasure-release'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['restaurants', 'rest-1', 'erasure'])).toBe(false);
    expect(platformAdminPathAllowed('POST', ['restaurants', 'rest-1', 'delete'])).toBe(false);
    expect(platformAdminPathAllowed('GET', ['..', 'auth', 'session'])).toBe(false);
    expect(platformAdminPathAllowed('PUT', ['affiliates', 'affiliate-1'])).toBe(false);
  });
});
