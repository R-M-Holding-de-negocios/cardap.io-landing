// Veio de Anfc-Cardapios/frontend/test (tarefa F2-T3): a candidatura entra pelo site.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/partners/apply/route';

// Aqui o proxy é do próprio site (src/lib/platform-api.ts) e precisa saber onde a API está.
beforeEach(() => { vi.stubEnv('PLATFORM_API_URL', 'http://127.0.0.1:8787'); });
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it('manda a candidatura do afiliado para a API, que é quem grava', async () => {
  const upstream = vi.fn().mockResolvedValue(Response.json({ success: true, partnerCode: 'partner_real' }, { status: 201 }));
  vi.stubGlobal('fetch', upstream);
  const request = new Request('http://localhost:3000/api/partners/apply', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'http://localhost:3000' },
    body: JSON.stringify({ fullName: 'Parceiro Teste', email: 'p@example.com', pixKey: 'pix-key' }),
  });
  const response = await POST(request);
  expect(response.status).toBe(201);
  expect(upstream).toHaveBeenCalledTimes(1);
  expect(new URL(upstream.mock.calls[0][0]).pathname).toBe('/api/partners/apply');
  expect(JSON.parse(new TextDecoder().decode(upstream.mock.calls[0][1].body))).toEqual({ fullName: 'Parceiro Teste', email: 'p@example.com', pixKey: 'pix-key' });
});
