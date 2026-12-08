'use client';
// Entrada do conteúdo ao rolar: o bloco sobe e aparece uma vez, quando entra na tela.
// Quem pediu menos movimento no sistema recebe o bloco já visível (regra no globals.css).
import React from 'react';

export default function Appear({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const alvo = React.useRef<HTMLDivElement>(null);
  const [dentro, setDentro] = React.useState(false);

  React.useEffect(() => {
    const no = alvo.current;
    if (!no || typeof IntersectionObserver === 'undefined') { setDentro(true); return; }
    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) { setDentro(true); observador.disconnect(); }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    observador.observe(no);
    return () => observador.disconnect();
  }, []);

  return <div ref={alvo} className={`appear ${dentro ? 'appear-in' : ''} ${className}`} style={dentro && delay ? { animationDelay: `${delay}ms` } : undefined}>{children}</div>;
}
