'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Três capturas reais do cardápio do restaurante de demonstração. As duas primeiras têm
// 810 × 1296; a do tema claro veio em 339 × 540 e por isso o aparelho nunca passa de 300 px.
const MODELS = [
  { label: 'Cartões', src: '/landing/explorar.webp', width: 810, height: 1296, alt: 'Cardápio em cartões, um prato por vez, mostrando o Burger bacon.', text: 'Um prato por vez, em cartões que o cliente passa com o dedo.' },
  { label: 'Grade', src: '/landing/cardapio-escuro.webp', width: 810, height: 1296, alt: 'Cardápio em grade, com fotos e preços de vários pratos na mesma tela.', text: 'Todos os pratos à vista, com busca e categorias no topo.' },
  { label: 'Tema claro', src: '/landing/cardapio-claro.webp', width: 339, height: 540, alt: 'Cardápio em tema claro, com o destaque da casa no topo.', text: 'Fundo claro, com os destaques da casa em primeiro plano.' },
];
const PLACES = ['front', 'right', 'left'] as const;

/** Os três modelos de cardápio: o escolhido vem para a frente, as setas trocam. */
export default function MenuShowcase() {
  const [active, setActive] = useState(0);
  // A troca só ganha o desfoque depois do primeiro clique, para a página não abrir se mexendo.
  const [moved, setMoved] = useState(false);
  const go = (index: number) => { setMoved(true); setActive((index + MODELS.length) % MODELS.length); };
  return (
    <div className="lp-showcase">
      <div className="lp-stage" data-moved={moved}>
        {MODELS.map((model, index) => {
          const place = PLACES[(index - active + MODELS.length) % MODELS.length];
          return (
            <div key={model.label} className="lp-phone" data-place={place} aria-hidden={place !== 'front'} onClick={place === 'front' ? undefined : () => go(index)}>
              <Image src={model.src} alt={place === 'front' ? model.alt : ''} width={model.width} height={model.height} sizes="300px" loading="lazy" />
            </div>
          );
        })}
      </div>
      <div className="lp-switch">
        <button type="button" className="lp-arrow lp-arrow-prev" aria-label="Modelo anterior" onClick={() => go(active - 1)}><ChevronLeft aria-hidden="true" /></button>
        <div className="lp-switch-text" aria-live="polite">
          <p className="lp-switch-name">{MODELS[active].label}<span aria-hidden="true"> · {active + 1}/{MODELS.length}</span></p>
          <p className="lp-showcase-text">{MODELS[active].text}</p>
        </div>
        <button type="button" className="lp-arrow lp-arrow-next" aria-label="Próximo modelo" onClick={() => go(active + 1)}><ChevronRight aria-hidden="true" /></button>
      </div>
    </div>
  );
}
