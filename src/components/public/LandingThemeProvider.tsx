import type { ReactNode } from 'react';
import type { LandingTheme } from '@/lib/landing-theme';

// Desde 14/12/2026 o site tem um visual só, o da página inicial nova: escuro e laranja.
// O tema claro e o botão de troca saíram; quem ainda pergunta o tema recebe sempre o escuro.
export function useLandingTheme(): { theme: LandingTheme } {
  return { theme: 'dark' };
}

/** Moldura das páginas públicas (cadastro, parceiros, portal do afiliado) com a paleta do site. */
export default function LandingThemeProvider({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`presentation-theme site-theme min-h-screen bg-cream flex flex-col relative overflow-x-clip ${className}`.trim()}>
      {children}
    </div>
  );
}
