import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { LANDING_ICONS } from '@/lib/landing-assets';

describe('TDD: Background Cênico & Despojado com Ícones Pastel', () => {
  it('deve conter exatamente os 8 ativos mapeados no catálogo', () => {
    const keys = Object.keys(LANDING_ICONS);
    expect(keys).toHaveLength(8);
    for (const [key, asset] of Object.entries(LANDING_ICONS)) {
      expect(asset.id).toBe(key);
      expect(asset.src).toMatch(/^\/images\/landing\/[\w-]+\.png$/);
    }
  });

  it('deve garantir que todos os 8 arquivos físicos existem no diretório public/', () => {
    for (const asset of Object.values(LANDING_ICONS)) {
      const publicPath = path.join(process.cwd(), 'public', asset.src.replace(/^\//, ''));
      expect(fs.existsSync(publicPath)).toBe(true);
      expect(fs.statSync(publicPath).size).toBeGreaterThan(1000);
    }
  });

  it('deve conter a foto realista do prato do cardápio em burger-real.jpg', () => {
    const dishPath = path.join(process.cwd(), 'public', 'images', 'landing', 'burger-real.jpg');
    expect(fs.existsSync(dishPath)).toBe(true);
    expect(fs.statSync(dishPath).size).toBeGreaterThan(5000);
  });

  it('deve garantir que ProductPreview.tsx usa a foto real do prato', () => {
    const productPreviewPath = path.join(
      process.cwd(),
      'src',
      'components',
      'public',
      'ProductPreview.tsx'
    );
    const content = fs.readFileSync(productPreviewPath, 'utf-8');
    expect(content).toContain('burger-real.jpg');
    expect(content).not.toContain('images.unsplash.com');
  });

  it('deve existir o componente LandingBackgroundScenery com composição de background despojado', () => {
    const sceneryPath = path.join(
      process.cwd(),
      'src',
      'components',
      'public',
      'LandingBackgroundScenery.tsx'
    );
    expect(fs.existsSync(sceneryPath)).toBe(true);

    const sceneryContent = fs.readFileSync(sceneryPath, 'utf-8');
    // Deve conter os elementos cênicos distribuídos no background com rotações orgânicas
    expect(sceneryContent).toContain('LANDING_ICONS');
    expect(sceneryContent).toContain('rotate');
  });

  // 14/12/2026: a página inicial foi refeita pelo briefing do João (assets/landing-cardapio.md) e
  // passou a mostrar só capturas do sistema real. Os ícones pastel deixaram de ser cenário dela;
  // a lista continua existindo para as outras páginas.
  it('a página inicial não usa mais os ícones pastel como cenário', () => {
    const pagina = fs.readFileSync(path.join(process.cwd(), 'src', 'app', 'page.tsx'), 'utf-8');
    expect(pagina).not.toContain('LANDING_ICONS');
    expect(pagina).toContain('/landing/pedidos-notebook.webp');
  });

  // 17/12/2026: no 4G fraco, o logo de 429 KB atrasava a imagem principal.
  it('as imagens da abertura são leves no celular', () => {
    const kb = (file: string) => fs.statSync(path.join(process.cwd(), 'public', file)).size / 1024;
    for (const file of ['logo-cardapio-dark.png', 'logo-cardapio-light.png']) expect(kb(file), file).toBeLessThan(40);
    for (const file of ['landing/pedidos-notebook-1000.webp', 'landing/explorar-400.webp']) expect(kb(file), file).toBeLessThan(60);
  });
});
