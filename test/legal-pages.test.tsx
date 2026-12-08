// Páginas públicas dos textos legais, geradas das minutas (D-T8e / F3-T8) por scripts/build-legal-pages.mjs.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PrivacyPage from '../src/app/politica-de-privacidade/page';
import CookiesPage from '../src/app/politica-de-cookies/page';
import TermsPage from '../src/app/termos-de-uso/page';

const BANNED = ['PENDENTE', 'PREENCHER', 'A CONFERIR', 'F3-T', 'Minuta redigida', 'proposta', '**', 'landing isolada', 'depende da'];
const TERMS_VERSION = 'Versão 0.5, de 01/12/2026';
const pages = [
  { name: 'privacidade', route: 'politica-de-privacidade', html: renderToStaticMarkup(<PrivacyPage />), sections: 13,
    has: ['CNPJ 57.365.327/0001-84', 'contato@mycardap.io', 'conta de cliente do cardap.io', 'Entrar com Google', 'BrasilAPI', 'exclui a conta em &quot;Minha conta&quot;', '2A. Se você faz um pedido pelo cardápio online', 'Nome, CPF ou CNPJ, e-mail, WhatsApp'] },
  { name: 'cookies', route: 'politica-de-cookies', html: renderToStaticMarkup(<CookiesPage />), sections: 6,
    has: ['__Host-cardapio_customer', '__Host-cardapio_google', 'cardapio-online:retomar', 'Hoje não há nenhum.', 'contato@mycardap.io'] },
  { name: 'termos', route: 'termos-de-uso', html: renderToStaticMarkup(<TermsPage />), sections: 14,
    has: ['CNPJ 57.365.327/0001-84', 'Básico, R$ 59,00 por mês', 'Essencial, R$ 79,00 por mês', 'o CNPJ e o endereço do restaurante', '7.5. No cardápio online', '12. Privacidade', '14. Lei e foro', 'Feira de Santana/BA'] },
];

describe.each(pages)('página legal: $name', ({ name, route, html, sections, has }) => {
  it('traz a versão e o conteúdo da minuta', () => {
    expect(html).toContain(name === 'cookies' ? 'Versão 0.4, de 01/12/2026' : name === 'privacidade' ? 'Versão 0.6, de 02/12/2026' : TERMS_VERSION);
    for (const text of has) expect(html, text).toContain(text);
    expect(html.match(/<h2/g)!.length).toBe(sections);
  });
  it('não leva marcação interna de minuta nem campo por preencher', () => {
    for (const banned of BANNED) expect(html, banned).not.toContain(banned);
  });
  it('é gerada pelo script, não escrita à mão', () => {
    expect(readFileSync(`src/app/${route}/page.tsx`, 'utf8')).toContain('GERADO por scripts/build-legal-pages.mjs');
  });
});

describe('termos publicados', () => {
  it('a seção de limite de responsabilidade, sem texto na minuta, não aparece vazia', () => {
    expect(pages[2].html).not.toContain('Limite de responsabilidade');
  });
});
