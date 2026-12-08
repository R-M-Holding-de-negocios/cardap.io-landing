'use client';
// Topo da página: o produto funcionando, em vez de uma foto parada. O feed passa os pratos,
// curtir põe no carrinho e o pedido chega ao painel da equipe — que é o que o cardap.io faz.
// A cena anda sozinha num laço de ~11 s. Quem pediu menos movimento no sistema vê a cena pronta,
// parada, com o pedido já enviado: nada de movimento, e nada de informação a menos.
import React from 'react';
import Image from 'next/image';
import { Heart, Check, ShoppingBag } from 'lucide-react';
import { LANDING_ICONS } from '@/lib/landing-assets';

// Pratos de demonstração do próprio cardap.io, como num cardápio de exemplo.
const DISHES = [
  { name: 'Burger da casa', price: 'R$ 32,00', photo: '/images/landing/burger-real.jpg', art: null, tint: '' },
  { name: 'Pizza margherita', price: 'R$ 48,00', photo: null, art: LANDING_ICONS.pizza.src, tint: 'linear-gradient(160deg,#FFE2CA,#F5A97A)' },
  { name: 'Limonada suíça', price: 'R$ 12,00', photo: null, art: LANDING_ICONS.drink.src, tint: 'linear-gradient(160deg,#FFF0DF,#F7C98B)' },
];
const PASSO = 2600, ENVIO = 2600, CICLO = DISHES.length * PASSO + ENVIO;

export default function HeroShowcase() {
  const [tempo, setTempo] = React.useState<number | null>(null);

  React.useEffect(() => {
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (quieto.matches) return;
    const inicio = performance.now();
    let quadro = 0;
    const passo = () => { setTempo((performance.now() - inicio) % CICLO); quadro = requestAnimationFrame(passo); };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, []);

  // Sem movimento: a cena pronta, com os três pratos no carrinho e o pedido já no painel.
  const parado = tempo === null;
  const indice = parado ? DISHES.length - 1 : Math.min(DISHES.length - 1, Math.floor(tempo / PASSO));
  const dentroDoPasso = parado ? PASSO : tempo - indice * PASSO;
  const enviando = parado || tempo >= DISHES.length * PASSO;
  const curtido = parado || dentroDoPasso > 1200;
  const noCarrinho = parado ? DISHES.length : indice + (dentroDoPasso > 1600 ? 1 : 0);
  const prato = DISHES[indice];

  return (
    <div className="relative mx-auto w-full max-w-[340px] sm:max-w-[520px]">
      {/* Brilhos quentes atrás da cena, para o celular não flutuar no vazio */}
      <div aria-hidden="true" className="pointer-events-none absolute -inset-10 -z-10">
        <div className="hero-glow hero-glow-a" /><div className="hero-glow hero-glow-b" />
      </div>
      <Image src={LANDING_ICONS.bell.src} alt="" width={128} height={128} aria-hidden="true" className="pointer-events-none absolute left-1 top-6 z-0 hidden w-20 -rotate-6 object-contain drop-shadow-md animate-float-slow sm:block lg:left-0 lg:w-24" />

      {/* O celular do cliente na mesa */}
      <div className="relative z-10 mx-auto w-[274px] rounded-[2.6rem] border-[7px] border-ink bg-ink shadow-[0_26px_60px_-24px_rgba(37,33,30,.65)] sm:ml-auto sm:mr-0 sm:w-[300px]">
        <div className="overflow-hidden rounded-[2.05rem] bg-[#0d0d0f]">
          <div className="flex items-center justify-between bg-[#0d0d0f] px-4 pb-2 pt-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-white/70">Mesa 04</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white/80">Modelo Reels</span>
          </div>

          <div className="relative h-[300px] w-full overflow-hidden sm:h-[330px]">
            <div key={indice} className="hero-feed absolute inset-0">
              {prato.photo
                ? <Image src={prato.photo} alt="Prato apresentado no cardápio em vídeo" fill sizes="300px" priority className="object-cover" />
                : <div className="flex h-full w-full items-center justify-center" style={{ background: prato.tint }}><Image src={prato.art!} alt="" width={220} height={220} aria-hidden="true" className="w-44 object-contain drop-shadow-md" /></div>}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pb-4 pt-12">
                <p className="text-lg font-black leading-tight text-white">{prato.name}</p>
                <p className="mt-0.5 text-sm font-bold text-white/85">{prato.price}</p>
              </div>
            </div>

            {/* Curtir: o gesto que põe o prato no carrinho */}
            <button type="button" tabIndex={-1} aria-hidden="true" className={`absolute right-3.5 top-3.5 inline-flex h-11 w-11 items-center justify-center rounded-full backdrop-blur transition-colors duration-300 ${curtido ? 'bg-white' : 'bg-white/25'}`}>
              <Heart className={`h-5 w-5 transition-transform duration-300 ${curtido ? 'scale-110 fill-current text-action' : 'text-white'}`} aria-hidden="true" />
            </button>
            {curtido && !enviando && <span key={`chip-${indice}`} className="hero-chip absolute left-1/2 top-[88px] z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[11px] font-black text-action shadow-lg">+1 no carrinho</span>}

            {enviando && <div className="hero-sent absolute inset-0 flex items-center justify-center bg-black/55">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-black text-ink shadow-lg"><Check className="h-4 w-4 text-action" aria-hidden="true" />Pedido enviado</span>
            </div>}
          </div>

          <div className="flex items-center justify-between gap-2 bg-[#0d0d0f] px-4 py-3">
            <span className="text-xs font-bold text-white/70">Minha mesa</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-action px-3 py-1.5 text-xs font-black text-white"><ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />{noCarrinho} {noCarrinho === 1 ? 'item' : 'itens'}</span>
          </div>
        </div>
      </div>

      {/* O mesmo pedido chegando para a equipe */}
      <div className="relative z-20 mt-5 w-full rounded-2xl border border-outline bg-white p-4 shadow-card sm:absolute sm:-left-4 sm:bottom-1 sm:mt-0 sm:w-[216px] lg:-left-10">
        <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-action">
          <span className={`h-1.5 w-1.5 rounded-full bg-action ${enviando ? '' : 'hero-pulse'}`} aria-hidden="true" />Painel da equipe
        </p>
        {enviando
          ? <div key="chegou" className="hero-panel"><p className="mt-1.5 text-sm font-black leading-tight text-ink">Mesa 04 enviou um pedido</p><p className="mt-1 text-xs font-semibold text-muted">{DISHES.map(d => d.name).join(' · ')}</p></div>
          : <><p className="mt-1.5 text-sm font-black leading-tight text-ink">Mesa 04 está montando o pedido</p><p className="mt-1 text-xs font-semibold text-muted">{noCarrinho} {noCarrinho === 1 ? 'item' : 'itens'} no carrinho</p></>}
      </div>
    </div>
  );
}
