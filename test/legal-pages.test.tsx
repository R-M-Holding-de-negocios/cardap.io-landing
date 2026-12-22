// Páginas públicas dos textos legais, geradas das minutas (D-T8e / F3-T8) por scripts/build-legal-pages.mjs.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PrivacyPage from '../src/app/politica-de-privacidade/page';
import CookiesPage from '../src/app/politica-de-cookies/page';
import TermsPage from '../src/app/termos-de-uso/page';
import AffiliateTermsPage from '../src/app/termos-de-afiliados/page';
import CustomerTermsPage from '../src/app/termos-do-cliente/page';

const BANNED = ['PENDENTE', 'PREENCHER', 'A CONFERIR', 'F3-T', 'Minuta redigida', 'minuta', 'proposta', '**', 'landing isolada', 'depende da', 'depende de tarefa', '[Revisão', 'Revisão jurídica', 'revisão jurídica', 'João', 'Notas da'];
const pages = [
  { name: 'privacidade', route: 'politica-de-privacidade', html: renderToStaticMarkup(<PrivacyPage />), sections: 13,
    has: ['CNPJ 70.657.332/0001-29', 'contato@mycardap.io', 'conta de cliente do cardap.io', 'Entrar com Google', 'BrasilAPI', 'exclui a conta em &quot;Minha conta&quot;', '2A. Se você faz um pedido pelo cardápio online', 'Nome, CPF ou CNPJ, e-mail, WhatsApp', 'Chave Pix e nome de quem recebe', 'O NIT/PIS é opcional', 'Canal de privacidade', 'Escritório de contabilidade', 'dados fiscais do afiliado'] },
  { name: 'cookies', route: 'politica-de-cookies', html: renderToStaticMarkup(<CookiesPage />), sections: 6,
    has: ['__Host-cardapio_customer', '__Host-cardapio_google', 'cardapio-online:retomar', 'Hoje não há nenhum.', 'contato@mycardap.io'] },
  { name: 'termos', route: 'termos-de-uso', html: renderToStaticMarkup(<TermsPage />), sections: 22,
    has: ['CNPJ 70.657.332/0001-29', 'Básico, R$ 59,00 por mês', 'Essencial, R$ 89,00 por mês', 'Bebida alcoólica não é pedida pelo cliente no sistema.', 'confere um documento de identidade com foto', 'O cardap.io não verifica a idade do cliente', '12 mensalidades', '10 dias corridos', '12. Limite de responsabilidade', '22. Transferência do contrato', 'Feira de Santana/BA'] },
  { name: 'afiliados', route: 'termos-de-afiliados', html: renderToStaticMarkup(<AffiliateTermsPage />), sections: 14,
    has: ['Termos do Programa de Afiliados', '1. Partes e objeto', '8.3.', 'são mantidas, salvo devolução ou contestação', 'não é cobrado, salvo fraude', 'com aviso por e-mail 30 dias antes', '6.4.', 'Dois restaurantes para o primeiro repasse', '90 dias corridos', 'qualquer que seja o número de restaurantes indicados', '5 dias úteis', 'deixa claro que recebe comissão', 'Feira de Santana/BA'] },
  { name: 'cliente', route: 'termos-do-cliente', html: renderToStaticMarkup(<CustomerTermsPage />), sections: 14,
    has: ['Termos de Uso para Clientes', '18 anos ou mais', 'bloquear a sua conta na loja dele', '5 dias corridos', 'Bebida alcoólica não é vendida pelo cardápio online.', 'não depende de aprovação do restaurante', 'mycardap.io/denunciar', 'No Pix antecipado, quem confirma o pagamento', '14. Lei e foro'] },
];

describe.each(pages)('página legal: $name', ({ name, route, html, sections, has }) => {
  it('traz a versão e o conteúdo da minuta', () => {
    const versions: Record<string, string> = { cookies: 'Versão 0.5, de 18/12/2026', privacidade: 'Versão 0.17, de 19/12/2026', termos: 'Versão 0.16, de 21/12/2026', afiliados: 'Versão 0.9, de 21/12/2026', cliente: 'Versão 0.8, de 20/12/2026' };
    expect(html).toContain(versions[name]);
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
  it('as notas internas do fim dos Termos do cliente não aparecem', () => {
    expect(pages[4].html).not.toContain('Origem de cada afirmação');
  });
});
