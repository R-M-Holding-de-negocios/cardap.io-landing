// Página pública da Política de Privacidade, gerada da minuta (D-T8e / F3-T8) por scripts/build-privacy-page.mjs.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PrivacyPage from '../src/app/politica-de-privacidade/page';

describe('Política de Privacidade publicada', () => {
  const html = renderToStaticMarkup(<PrivacyPage />);
  it('traz a versão, o responsável, a conta do cliente, o Google e a BrasilAPI', () => {
    for (const text of ['Versão 0.4, de 01/12/2026', 'CNPJ 57.365.327/0001-84', 'contato@mycardap.io', 'conta de cliente do cardap.io', 'Entrar com Google', 'BrasilAPI', 'exclui a conta em &quot;Minha conta&quot;', '2A. Se você faz um pedido pelo cardápio online'])
      expect(html, text).toContain(text);
    expect(html.match(/<h2/g)!.length).toBe(13);
    expect(html).toContain('<table');
  });
  it('não leva marcação interna de minuta nem campo por preencher', () => {
    for (const banned of ['PENDENTE', 'PREENCHER', 'F3-T', 'Minuta redigida', 'proposta', '**', 'landing isolada']) expect(html, banned).not.toContain(banned);
  });
  it('é gerada pelo script, não escrita à mão', () => {
    expect(readFileSync('src/app/politica-de-privacidade/page.tsx', 'utf8')).toContain('GERADO por scripts/build-privacy-page.mjs');
  });
});
