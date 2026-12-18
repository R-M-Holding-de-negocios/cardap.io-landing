// Página inicial refeita em 14/12/2026 pelo briefing do João (assets/landing-cardapio.md; tarefa
// LANDING-T1 do repositório Anfc-Cardapios). Estes testes leem os arquivos da página e guardam o
// que o briefing e as decisões anteriores pedem: o que é anunciado, a quem pertence cada recurso,
// as imagens que existem de verdade e o comportamento acessível das partes interativas.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(file, 'utf8');
const page = read('src/app/page.tsx');
const partsDir = 'src/components/landing';
const parts = Object.fromEntries(readdirSync(partsDir).map(file => [file, read(`${partsDir}/${file}`)]));
const everything = [page, ...Object.values(parts)].join('\n');
const css = read('src/app/landing.css');

describe('página inicial: estrutura do briefing', () => {
  it('tem um único h1, com a frase de abertura', () => {
    expect(everything.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(page).toContain('Seu restaurante inteiro.');
    expect(page).toContain('Em uma única plataforma.');
  });

  it('tem as seções com âncora na ordem de leitura, e os planos reais', () => {
    const order = ['id="cardapio"', 'id="atendimento"', 'id="gestao"', 'id="planos"', 'id="duvidas"'].map(id => page.indexOf(id));
    for (const at of order) expect(at).toBeGreaterThan(0);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const text of ['R$ 59', 'R$ 89', 'R$ 129', 'planSignupUrl(']) expect(page).toContain(text);
  });

  it('sem ambiente público de demonstração: o segundo botão leva aos modelos e não existe seção de demonstração', () => {
    expect(page).toContain('Ver modelos de cardápio');
    expect(page).toContain('href="#cardapio"');
    expect(everything).not.toContain('id="demo"');
    expect(everything).not.toMatch(/localhost|\/m\/|secureToken/);
  });

  it('os botões levam ao cadastro e ao login reais', () => {
    expect(page).toContain('signupUrl()');
    expect(parts['LandingHeader.tsx']).toContain("productUrl('/login')");
    expect(parts['LandingHeader.tsx']).toContain('signupUrl()');
    expect(everything).not.toMatch(/href=(""|"#"|\{''\})/);
  });
});

describe('página inicial: o que é anunciado', () => {
  it('não promete iFood, teste gratuito, desconto nem números de clientes', () => {
    for (const word of ['iFood', 'grátis', 'gratuito', 'desconto', 'Mais escolhido']) expect(everything).not.toContain(word);
    // WhatsApp não é recurso do sistema; só pode aparecer como o contato da lista de espera.
    const { 'Waitlist.tsx': _form, ...others } = parts;
    const sellable = [page, ...Object.values(others)].join('\n').replace(/chamamos você pelo WhatsApp/g, '');
    expect(sellable).not.toContain('WhatsApp');
  });

  // Regra que vem de 03/12/2026: estoque, fichas, compras e cardápio online são do plano Pro.
  // O briefing de 14/12 mostra esses recursos fora do cartão do plano; então cada bloco que os
  // anuncia diz a que plano pertence.
  it('estoque, fichas técnicas e pedidos online aparecem marcados como plano Pro', () => {
    expect(page).toMatch(/title: 'Estoque',\s*plan: 'Plano Pro'/);
    expect(page).toMatch(/title: 'Fichas técnicas',\s*plan: 'Plano Pro'/);
    expect(parts['ManagementTabs.tsx']).toMatch(/label: 'Pedidos online',\s*plan: 'Plano Pro'/);
    const pro = page.slice(page.indexOf("id: 'pro'"));
    expect(pro).toContain('Cardápio online próprio, com entrega e retirada');
    expect(pro).toContain('Controle de estoque e inventários');
    expect(pro).toContain("action: 'Continuar com o Pro'");
  });

  it('os planos repetem a oferta oficial (billing-plans.ts do sistema)', () => {
    for (const text of ['Cardápio acessado por QR Code ou NFC', 'Modelos Cinema, Imersivo, Editorial e Vitrine', 'Modelos Crush, Passarela, Conversas & Status e Reels', 'Pedido de conta pelo celular do cliente', 'Chamadas de garçom', 'Exportação de relatórios em CSV', 'Pedidos de compra e recebimentos'])
      expect(page, text).toContain(text);
  });

  it('as respostas das dúvidas dizem o que o sistema faz', () => {
    for (const text of ['QR Code', 'NFC', 'PIN', '8 modelos', 'CSV']) expect(page, text).toContain(text);
    expect(page).toContain('<details');
    expect(page).toContain('<summary');
  });

  it('os avisos do atendimento são identificados como exemplo', () => {
    expect(page).toContain('Exemplo de atendimento');
    for (const text of ['Mesa 04 chamou o garçom', 'Mesa 08 pediu a conta', 'Pedido entregue']) expect(page).toContain(text);
  });
});

describe('página inicial: imagens', () => {
  const sources = [...everything.matchAll(/\/landing\/[\w-]+\.\w+/g)].map(match => match[0]);
  it('toda imagem citada existe em public/landing e tem tamanho declarado', () => {
    expect(sources.length).toBeGreaterThanOrEqual(8);
    for (const src of sources) expect(existsSync(`public${src}`), src).toBe(true);
    // <img> só nas duas da abertura, que têm versão menor para o celular (17/12/2026).
    const tags = everything.match(/<img\s[^>]*>/g) ?? [];
    expect(tags).toHaveLength(2);
    for (const tag of tags) { expect(tag).toContain('srcSet='); expect(tag).toMatch(/width=\{\d+\} height=\{\d+\}/); }
  });
  it('só a abertura é carregada na frente; as composições alternativas não são publicadas', () => {
    expect(page.match(/loading="eager"/g)?.length).toBe(2);
    for (const name of ['relatorios-notebook', 'mesas-notebook']) expect(everything).not.toContain(name);
  });
  // As duas telas que vieram em PNG têm 339 px de largura: nunca são mostradas maiores que isso.
  it('as duas telas pequenas não são ampliadas', () => {
    expect(css).toMatch(/--lp-phone: min\(300px,/);
    expect(css).toMatch(/--lp-waiter: min\(320px,/);
  });
});

describe('página inicial: interações acessíveis', () => {
  it('menu do celular: botão com estado, Escape fecha e o foco volta ao botão', () => {
    const header = parts['LandingHeader.tsx'];
    expect(header).toContain('aria-expanded={open}');
    expect(header).toContain('aria-controls="lp-menu"');
    expect(header).toContain("event.key === 'Escape'");
    expect(header).toContain('buttonRef.current?.focus()');
  });
  // 14/12/2026, pedido do João: em vez de três botões com nome em cima, setas ao lado dos
  // celulares (embaixo, no celular), e a troca rápida com desfoque.
  it('seletor de cardápios: setas com nome acessível, modelo atual anunciado, começando em Cartões', () => {
    const showcase = parts['MenuShowcase.tsx'];
    for (const label of ['Cartões', 'Grade', 'Tema claro']) expect(showcase).toContain(label);
    expect(showcase).toContain('aria-label="Modelo anterior"');
    expect(showcase).toContain('aria-label="Próximo modelo"');
    expect(showcase).toContain('aria-live="polite"');
    expect(showcase).toContain('useState(0)');
    expect(showcase).not.toContain('aria-pressed');
    expect(css).toMatch(/@keyframes lp-swap-front[^}]*blur\(/);
  });
  it('abas da gestão: papéis, painel associado, setas e ampliação em diálogo', () => {
    const tabs = parts['ManagementTabs.tsx'];
    for (const text of ['role="tablist"', 'role="tab"', 'role="tabpanel"', 'aria-controls=', 'aria-labelledby=', "'ArrowRight'", "'ArrowLeft'", '<dialog', 'showModal()', 'Fechar']) expect(tabs, text).toContain(text);
    for (const label of ['Pedidos online', 'Relatórios', 'Mesas e QR Codes']) expect(tabs).toContain(label);
  });
  it('o movimento para para quem pediu menos movimento, e o foco é visível', () => {
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('scroll-margin-top');
  });
});
