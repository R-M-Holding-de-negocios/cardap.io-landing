// F3-T33 do repositório Anfc-Cardapios: a página inicial descreve as funcionalidades que existem e
// marca como "em breve" o que o ESCOPO (seção 3.2) deixou para depois.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const page = readFileSync('src/app/page.tsx', 'utf8');

describe('funcionalidades anunciadas na página inicial', () => {
  // 03/12, decisão do João: o bloco "O que ainda não está no ar" saiu, porque o site só vai ao
  // ar quando o Pro estiver pronto. A trava que fica, e que é a mesma de sempre: estoque,
  // fornecedores, compras e cardápio online só podem aparecer dentro do cartão do Pro, que não é
  // contratável — mostra "Em breve" e a lista de espera no lugar do botão.
  it('só cita estoque, fornecedores, compras e cardápio online dentro do plano Pro', () => {
    expect(page).not.toContain('COMING_SOON');
    const inicioPro = page.indexOf("id: 'pro'"), fimPro = page.indexOf('].map((plan)');
    expect(inicioPro, 'não achei o cartão do Pro').toBeGreaterThan(0);
    const pro = page.slice(inicioPro, fimPro), resto = page.slice(0, inicioPro) + page.slice(fimPro);
    for (const item of ['estoque', 'fornecedores', 'de compra', 'ardápio online']) {
      expect(pro, `"${item}" devia estar no cartão do Pro`).toContain(item);
      expect(resto, `"${item}" não pode aparecer fora do cartão do Pro`).not.toContain(item);
    }
    // 03/12, segunda decisão do mesmo dia: o Pro deixou de ser "em breve" e virou contratável
    // como os outros dois, então o que esta regra guarda agora é só onde essas quatro coisas podem
    // ser citadas — a promessa de cada uma ainda é do Pro, e não do Básico nem do Essencial.
    expect(pro).toContain("action: 'Continuar com o Pro'");
  });

  it('não promete integração com iFood', () => {
    expect(page).not.toContain('iFood');
  });

  it('conta a diferença do produto: os 8 modelos e o carrinho por curtida', () => {
    expect(page).toContain('8 modelos');
    expect(page).toContain('Reels');
    expect(page).toContain('curtir');
    // Os modelos por plano têm de bater com menu-templates.ts.
    for (const template of ['Cinema', 'Imersivo', 'Editorial', 'Vitrine', 'Crush', 'Passarela', 'Conversas & Status']) {
      expect(page, `falta o modelo ${template}`).toContain(template);
    }
  });

  it('diz o que cada tela faz, sem as frases vagas de antes', () => {
    expect(page).not.toContain('dá andamento ao atendimento');
    expect(page).not.toContain('acompanhar informações da parceria');
    expect(page).not.toContain('envia a solicitação pelo próprio celular');
    // Pontos concretos que o sistema cumpre.
    expect(page).toContain('PIN');
    expect(page).toContain('servidor');
    expect(page).toContain('CSV');
  });

  // 03/12: os oito modelos ganharam uma amostra do estilo de cada um, desenhada em CSS. Ela é
  // decoração: o nome, o plano e a descrição continuam sendo texto, e a amostra fica fora da
  // leitura de quem usa leitor de tela.
  it('mostra os oito modelos com nome, plano e uma amostra do estilo', () => {
    const page = readFileSync('src/app/page.tsx', 'utf8');
    for (const nome of ['Cinema', 'Imersivo', 'Editorial', 'Vitrine', 'Crush', 'Passarela', 'Conversas &amp; Status', 'Reels'])
      expect(page, nome).toContain(nome);
    expect(page).toContain('<MenuTemplateThumb');
    expect(readFileSync('src/components/public/MenuTemplateThumb.tsx', 'utf8')).toContain('aria-hidden="true"');
  });

  // 03/12, decisão do João: a página tem de ter movimento ("agora ele só está bem estático").
  // A regra que fica é outra: o movimento não substitui conteúdo e para inteiro para quem pediu
  // menos movimento no sistema — e aí a cena do topo mostra o fim da história, não um quadro vazio.
  it('tem movimento no topo, e ele para para quem pediu menos movimento', () => {
    const page = readFileSync('src/app/page.tsx', 'utf8');
    expect(page).toContain('<HeroShowcase');
    const cena = readFileSync('src/components/public/HeroShowcase.tsx', 'utf8');
    expect(cena).toContain("matchMedia('(prefers-reduced-motion: reduce)')");
    expect(cena).toContain("if (quieto.matches) return;");
    expect(readFileSync('src/app/globals.css', 'utf8')).toContain('prefers-reduced-motion: reduce');
  });

  it('os títulos principais têm mais contraste que o texto corrido', () => {
    // Antes, h1 e h2 usavam text-muted, a mesma cor do parágrafo.
    expect(page).not.toMatch(/<h1[^>]*text-muted/);
    expect(page).toMatch(/<h1[^>]*text-ink/);
  });
});
