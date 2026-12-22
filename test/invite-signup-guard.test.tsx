// CONV-T1: sem o convite conferido, o envio fica travado. Senão a conta nasceria com cobrança, sem o teste prometido.
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import RegistrationForm from '@/app/cadastro/RegistrationForm';
import { readInvite } from '@/lib/signup-invites';

const query = vi.hoisted(() => ({ value: '' }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(query.value), useRouter: () => ({ push() {} }), usePathname: () => '/cadastro' }));
const submit = (html: string) => html.match(/<button type="submit"[^>]*>/)![0];

it('enquanto o convite é conferido, não dá para enviar nem escolher plano', () => {
  query.value = `convite=${'a'.repeat(43)}`;
  const html = renderToStaticMarkup(<RegistrationForm />);
  expect(submit(html)).toMatch(/disabled=""/); expect(html).toContain('Conferindo seu convite'); expect(html).not.toContain('Escolha seu plano<');
  query.value = '';
  expect(submit(renderToStaticMarkup(<RegistrationForm />))).not.toMatch(/disabled=""/);
});
it('só o 404 quer dizer convite inválido; o resto é falha, e a pessoa tenta de novo', async () => {
  expect(await readInvite(new Response('{}', { status: 404 }))).toBeNull();
  expect(await readInvite(Response.json({ trial: { planId: 'pro' } }))).toEqual({ trial: { planId: 'pro' } });
  for (const status of [429, 500, 502]) await expect(readInvite(new Response('{}', { status }))).rejects.toThrow();
});
