import type { Metadata } from 'next';

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminAreaLayout({ children }: { children: React.ReactNode }) {
  // O admin usa a paleta do site (LANDING-T2); a estrutura das telas não muda.
  return <div className="site-theme">{children}</div>;
}
