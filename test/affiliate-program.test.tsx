// LANC-T6: abertura sem o programa de afiliados. A chave fecha só a entrada.
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import RegistrationForm from '@/app/cadastro/RegistrationForm';
import Page from '@/app/parceiros/page';
import LandingFooter from '@/components/landing/LandingFooter';
import { referralDestination } from '@/lib/prelaunch';

const program = vi.hoisted(() => ({ open: false }));
vi.mock('@/lib/affiliate-program', () => ({ get AFFILIATES_OPEN() { return program.open; } }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams('plan=basic&ref=ABCDEF123456'), useRouter: () => ({ push() {} }), usePathname: () => '/' }));
function render(open: boolean) {
  program.open = open;
  return { page: renderToStaticMarkup(<Page />), footer: renderToStaticMarkup(<LandingFooter />), form: renderToStaticMarkup(<RegistrationForm />), go: (host: string) => referralDestination(host, 'ABCDEF123456') };
}

it('o programa só abre no pacote que abre o cadastro (AFIL-T5)', async () => {
  for (const [valor, aberto] of [[undefined, false], ['on', false], ['off', true]] as const) {
    vi.resetModules(); if (valor) vi.stubEnv('NEXT_PUBLIC_PRELAUNCH', valor);
    expect((await vi.importActual<{ AFFILIATES_OPEN: boolean }>('@/lib/affiliate-program')).AFFILIATES_OPEN, String(valor)).toBe(aberto);
    vi.unstubAllEnvs();
  }
});
it('fechado: sem candidatura, sem links no rodapé, sem código no cadastro nem no link de indicação', () => {
  const { page, footer, form, go } = render(false);
  expect(page).toContain('O programa de afiliados ainda não abriu');
  expect(page).toContain('href="/partner/login"');
  expect(page).not.toContain('<form');
  expect(footer).not.toContain('href="/parceiros"'); expect(footer).not.toContain('href="/partner/login"');
  expect(footer).toContain('href="/termos-de-afiliados"');
  expect(form).toContain('Criar conta e continuar'); expect(form).not.toContain('código de afiliado'); expect(form).not.toContain('ABCDEF123456');
  expect(go('mycardap.io')).toBe('/#lista'); expect(go('hml.mycardap.io')).toBe('/cadastro');
});
it('aberto: tudo como antes', () => {
  const { page, footer, form, go } = render(true);
  expect(page).toContain('Enviar candidatura de parceiro');
  expect(footer).toContain('href="/parceiros"');
  expect(form).toContain('código de afiliado'); expect(form).toContain('ABCDEF123456');
  expect(go('mycardap.io')).toBe('/?ref=ABCDEF123456#lista'); expect(go('hml.mycardap.io')).toBe('/cadastro?ref=ABCDEF123456');
});
