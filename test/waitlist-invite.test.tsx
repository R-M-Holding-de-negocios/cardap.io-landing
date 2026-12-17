// Convite pessoal da lista e "Definir afiliado". Spec: Anfc-Cardapios/docs/superpowers/specs/2026-12-17-convite-e-definir-afiliado-design.md
import { afterEach, describe, expect, it, vi } from 'vitest';
import { platformAdminPathAllowed } from '@/lib/platform-admin-paths';
import { inviteLink, inviteMessage, inviteTokenFrom, whatsappInviteUrl } from '@/lib/waitlist-invite';

const redirecionado = vi.fn((_: string) => { throw new Error('NEXT_REDIRECT'); });
vi.mock('next/navigation', async (original) => ({ ...(await original() as object), redirect: (to: string) => redirecionado(to), notFound: () => { throw new Error('NEXT_NOT_FOUND'); } }));
afterEach(() => { vi.unstubAllGlobals(); delete process.env.PLATFORM_API_URL; });
const TOKEN = 'abcDEF123_-abcDEF123_-abcDEF123_-abcDEF12';

describe('convite', () => {
  it('o admin alcança só as duas rotas novas', () => {
    expect(platformAdminPathAllowed('POST', ['support', 'TKT-1', 'invite'])).toBe(true);
    expect(platformAdminPathAllowed('POST', ['restaurants', 'r1', 'affiliate'])).toBe(true);
    expect(platformAdminPathAllowed('GET', ['support', 'TKT-1', 'invite'])).toBe(false);
  });
  it('monta o link, a mensagem e a conversa do WhatsApp', () => {
    const link = inviteLink('https://mycardap.io', TOKEN);
    expect(link).toBe(`https://mycardap.io/convite/${TOKEN}`);
    const text = inviteMessage('Ana Souza', link);
    expect(text).toContain('Oi, Ana!'); expect(text).toContain(link);
    expect(whatsappInviteUrl('75999991234', text)).toBe(`https://wa.me/5575999991234?text=${encodeURIComponent(text)}`);
  });
  it('só aceita código no formato', () => {
    expect(inviteTokenFrom(TOKEN)).toBe(TOKEN);
    for (const bad of ['', 'curto', `${TOKEN}!`, null]) expect(inviteTokenFrom(bad)).toBe('');
  });
  it('/convite/<código> leva ao cadastro com o convite', async () => {
    const { default: Page } = await import('@/app/convite/[token]/page');
    await expect(Page({ params: Promise.resolve({ token: TOKEN }) })).rejects.toThrow('NEXT_REDIRECT');
    expect(redirecionado).toHaveBeenCalledWith(`/cadastro?convite=${TOKEN}`);
    await expect(Page({ params: Promise.resolve({ token: 'x' }) })).rejects.toThrow('NEXT_NOT_FOUND');
  });
  it('a rota do convite repassa só código no formato', async () => {
    process.env.PLATFORM_API_URL = 'http://127.0.0.1:8787';
    const call = vi.fn(async (_url: URL | string) => Response.json({ success: true })); vi.stubGlobal('fetch', call);
    const { GET } = await import('@/app/api/public/invite/[token]/route');
    const get = (token: string) => GET(new Request(`http://127.0.0.1:3001/api/public/invite/${token}`), { params: Promise.resolve({ token }) });
    expect((await get(TOKEN)).status).toBe(200);
    expect(String(call.mock.calls[0][0])).toContain(`/api/public/invite/${TOKEN}`);
    expect((await get('..%2Fadmin')).status).toBe(404);
    expect(call).toHaveBeenCalledTimes(1);
  });
});

describe('telas do admin', () => {
  it('o convite mostra quem indicou e o botão; quem já cadastrou não ganha botão', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { default: WaitlistInvite } = await import('@/components/platform-admin/WaitlistInvite');
    const open = renderToStaticMarkup(<WaitlistInvite id="TKT-1" ticket={{ name: 'Ana', whatsapp: '75999991234', affiliateCode: 'ABCDEF123456' }} />);
    expect(open).toContain('Gerar convite'); expect(open).toContain('ABCDEF123456');
    const done = renderToStaticMarkup(<WaitlistInvite id="TKT-1" ticket={{ signedUp: { at: '2026-12-20T12:00:00.000Z' } }} />);
    expect(done).toContain('Já se cadastrou'); expect(done).not.toContain('Gerar');
  });
  it('o restaurante mostra o afiliado atual e pede código e motivo', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { default: RestaurantAffiliate } = await import('@/components/platform-admin/RestaurantAffiliate');
    const html = renderToStaticMarkup(<RestaurantAffiliate id="r1" current="ABCDEF123456" />);
    for (const text of ['ABCDEF123456', 'Código do afiliado', 'Motivo', 'Trocar afiliado']) expect(html).toContain(text);
    expect(renderToStaticMarkup(<RestaurantAffiliate id="r1" current={null} />)).toContain('Definir afiliado');
  });
  it('o cadastro manda o convite e trava o código do afiliado', async () => {
    const { readFileSync } = await import('node:fs');
    const form = readFileSync('src/app/cadastro/RegistrationForm.tsx', 'utf8');
    expect(form).toContain("invited==='ok'?{invite}:{}");
    expect(form).toContain('readOnly={locked}');
    // Contato sem afiliado continua podendo digitar um cupom.
    expect(form).toContain("!locked&&ref.trim()?{ref:");
  });
});
