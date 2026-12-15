// 14/12/2026, pedido do João: as outras páginas do site passam a ter o mesmo visual da página
// inicial nova (escuro e laranja, texto off-white, DM Sans). Tarefa LANDING-T2.
// O site deixa de ter tema claro e o botão de trocar tema; o admin não muda.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(file, 'utf8');
const globals = read('src/app/globals.css');
const provider = read('src/components/public/LandingThemeProvider.tsx');
const navbar = read('src/components/public/Navbar.tsx');
const footer = read('src/components/public/Footer.tsx');
const header = read('src/components/landing/LandingHeader.tsx');
const landingFooter = read('src/components/landing/LandingFooter.tsx');

describe('visual único do site', () => {
  it('a paleta da página inicial vale para as páginas públicas, sem alcançar o admin', () => {
    const block = globals.slice(globals.indexOf('html[data-theme="dark"] .site-theme,'));
    expect(block.length).toBeGreaterThan(100);
    for (const token of ['--theme-cream: #0b0b0b', '--theme-surface: #151515', '--theme-ink: #f1ece3', '--theme-muted: #b8b8be', '--theme-orange: #ff7614', '--theme-on-action: #111111']) expect(block, token).toContain(token);
    expect(globals).toMatch(/\.site-theme :is\(h1,h2,h3,h4\) \{[^}]*'DM Sans'/);
    expect(read('src/components/platform-admin/AdminShell.tsx')).not.toContain('site-theme');
    expect(read('src/app/admin/login/page.tsx')).not.toContain('site-theme');
  });

  it('não existe mais tema claro nem botão de trocar tema', () => {
    expect(provider).toContain('site-theme');
    expect(provider).not.toContain('home-theme');
    expect(provider).not.toContain('LandingThemeToggle');
    expect(provider).not.toContain('localStorage');
    expect(navbar).not.toContain('LandingThemeToggle');
  });

  it('cabeçalho e rodapé das outras páginas são os da página inicial, com âncoras que voltam para ela', () => {
    expect(navbar).toContain('LandingHeader');
    expect(footer).toContain('LandingFooter');
    expect(navbar).not.toMatch(/como-funciona|#sistema/);
    expect(header).toContain('`${base}#');
    expect(landingFooter).toContain('`${base}#');
    expect(header).toContain("import '@/app/landing.css'");
  });

  it('páginas fora do provedor também usam o visual: textos legais, /login e aviso de cookies', () => {
    for (const file of ['src/components/public/LegalPage.tsx', 'src/app/login/page.tsx', 'src/components/public/CookieConsent.tsx']) expect(read(file), file).toContain('site-theme');
  });
});
