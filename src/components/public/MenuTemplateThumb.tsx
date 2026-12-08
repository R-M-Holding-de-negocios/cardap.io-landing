// Miniatura do estilo de cada modelo de cardápio. Não é foto da tela: é uma amostra das cores e
// do arranjo que o modelo usa, desenhada em CSS. Cores e arranjo saem da descrição de cada modelo
// em `frontend/src/lib/menu-templates.ts` (repositório do sistema) — não inventar modelo nem cor.
import React from 'react';

type Skin = { bg: string; ink: string; accent: string; soft: string };

const SKINS: Record<string, Skin> = {
  // Cinema: "preto e cobre, fileiras de pôsteres".
  cinema: { bg: '#101014', ink: '#f6f1ea', accent: '#c87d3f', soft: '#39383f' },
  // Imersivo: "fotos e vídeos em destaque, feed vertical".
  imersivo: { bg: '#15161a', ink: '#f4f4f5', accent: '#e4703a', soft: '#3a3b42' },
  // Editorial: "duas colunas, fundo creme, títulos serifados".
  editorial: { bg: '#f6efe2', ink: '#2a2118', accent: '#9a6a3a', soft: '#e3d7c3' },
  // Vitrine: "marfim e verde-oliva, carrossel".
  vitrine: { bg: '#f4f1e6', ink: '#2c3120', accent: '#5f7039', soft: '#dedac6' },
  // Crush: "cartas sobrepostas, preto fosco, destaques vermelhos".
  crush: { bg: '#141414', ink: '#f5f5f5', accent: '#d7232f', soft: '#3a3a3a' },
  // Passarela: "branco, preto e vermelho, busca e grade".
  passarela: { bg: '#ffffff', ink: '#111111', accent: '#d7232f', soft: '#ececec' },
  // Conversas & Status: "categorias como conversas, produtos em mensagens, destaques nos status".
  conversas: { bg: '#15181b', ink: '#eceff1', accent: '#d98b3f', soft: '#333c43' },
  // Reels: "vídeos em tela cheia, curtir põe no carrinho".
  reels: { bg: '#0d0d0f', ink: '#ffffff', accent: '#ff5a3d', soft: '#34343a' },
};

const bar = (color: string, width: string, height = 4, radius = 2) =>
  ({ background: color, width, height, borderRadius: radius } as React.CSSProperties);
// Os blocos que representam foto ou vídeo levam um degradê leve, senão leem como retângulo vazio.
const photo = (skin: Skin, strong = false) =>
  ({ background: strong ? `linear-gradient(145deg, ${skin.accent}, ${skin.soft})` : `linear-gradient(145deg, ${skin.soft}, ${skin.bg})` } as React.CSSProperties);

/** O arranjo de cada modelo, desenhado com blocos simples. */
function Layout({ id, skin }: { id: string; skin: Skin }) {
  const { ink, accent, soft } = skin;
  if (id === 'cinema' || id === 'passarela') return (
    <>
      <div className="relative h-[34%] w-full rounded" style={photo(skin, true)}>
        <span className="absolute bottom-1.5 left-1.5 block" style={bar(ink, '40%', 3)} />
      </div>
      <div style={bar(ink, '55%', 4)} />
      {[0, 1].map(row => (
        <div key={row} className="flex gap-1.5">{[0, 1, 2].map(cell => <div key={cell} className="h-7 flex-1 rounded" style={photo(skin)} />)}</div>
      ))}
    </>
  );
  if (id === 'imersivo' || id === 'reels') return (
    <>
      <div className="relative w-full flex-1 rounded" style={photo(skin)}>
        <span className="absolute right-1.5 top-1.5 block h-4 w-4 rounded-full" style={{ background: accent }} />
        <span className="absolute bottom-2 left-2 block" style={bar(ink, '46px', 4)} />
        <span className="absolute bottom-1 left-2 block" style={bar(accent, '28px', 3)} />
      </div>
      <div className="flex gap-1.5">{[0, 1].map(cell => <div key={cell} className="h-6 flex-1 rounded" style={photo(skin)} />)}</div>
    </>
  );
  if (id === 'editorial') return (
    <>
      <div style={bar(ink, '70%', 6)} />
      <div style={bar(soft, '40%', 3)} />
      <div className="flex flex-1 gap-2">{[0, 1].map(col => (
        <div key={col} className="flex flex-1 flex-col gap-1.5">
          <div className="h-10 w-full rounded" style={{ background: col === 0 ? accent : soft, opacity: col === 0 ? .85 : 1 }} />
          <div style={bar(soft, '85%', 3)} /><div style={bar(soft, '60%', 3)} />
        </div>
      ))}</div>
    </>
  );
  if (id === 'vitrine') return (
    <>
      <div style={bar(ink, '45%', 4)} />
      <div className="flex flex-1 gap-1.5">
        <div className="flex w-[62%] flex-col justify-end gap-1 rounded p-1.5" style={photo(skin, true)}>
          <span className="block" style={bar('#ffffff', '70%', 4)} /><span className="block" style={bar('#ffffff', '45%', 3)} />
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="flex-1 rounded" style={photo(skin)} /><div className="flex-1 rounded" style={photo(skin)} />
        </div>
      </div>
      <div className="flex justify-center gap-1">{[0, 1, 2].map(dot => <span key={dot} className="block h-1.5 w-1.5 rounded-full" style={{ background: dot === 0 ? accent : soft }} />)}</div>
    </>
  );
  if (id === 'crush') return (
    <div className="relative flex-1">
      <div className="absolute inset-x-5 top-3 h-[72%] rotate-[-6deg] rounded-lg" style={{ background: soft }} />
      <div className="absolute inset-x-3 top-1 h-[74%] rotate-[4deg] rounded-lg" style={photo(skin)} />
      <div className="absolute inset-x-1 top-0 flex h-[76%] flex-col justify-end gap-1 rounded-lg p-2" style={photo(skin, true)}>
        <span className="block" style={bar('#ffffff', '60%', 4)} /><span className="block" style={bar('#ffffff', '35%', 3)} />
      </div>
    </div>
  );
  // Conversas & Status
  return (
    <>
      <div className="flex gap-1.5">{[0, 1, 2, 3].map(dot => <span key={dot} className="block h-5 w-5 rounded-full" style={{ background: dot === 0 ? accent : soft }} />)}</div>
      {[0, 1, 2].map(line => (
        <div key={line} className="flex items-center gap-1.5">
          <span className="block h-4 w-4 shrink-0 rounded-full" style={{ background: soft }} />
          <span className="block flex-1 rounded px-1 py-1" style={{ background: soft }}><span className="block" style={bar(ink, line === 0 ? '70%' : '45%', 3)} /></span>
        </div>
      ))}
      <div className="mt-auto h-5 w-full rounded" style={{ background: accent, opacity: .9 }} />
    </>
  );
}

export default function MenuTemplateThumb({ id, className = '' }: { id: string; className?: string }) {
  const skin = SKINS[id] ?? SKINS.cinema;
  return (
    <div aria-hidden="true" className={`flex aspect-[4/5] w-full flex-col gap-1.5 overflow-hidden rounded-xl p-2.5 ${className}`} style={{ background: skin.bg }}>
      <Layout id={id} skin={skin} />
    </div>
  );
}
