import type { ReactNode } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

/** `notice`: texto do quadro no topo. Sem ele, vale o aviso de documento provisório. */
export default function LegalPage({ title, children, notice }: { title: string; children: ReactNode; notice?: ReactNode }) {
  return <div className="presentation-theme site-theme min-h-screen bg-cream text-ink">
    <Navbar />
    <main className="mx-auto max-w-3xl px-5 py-10 sm:py-16">
      <p className="text-sm font-bold uppercase tracking-wider text-action">cardap.io · informações legais</p>
      <h1 className="mt-3 text-3xl font-black sm:text-5xl">{title}</h1>
      <p className="mt-4 rounded-xl border border-orange-200 bg-peach p-4 text-sm leading-relaxed">{notice ?? 'Documento referente a esta landing isolada. A identificação do responsável e os detalhes do serviço contratado ainda precisam ser confirmados antes da publicação. As regras de cadastro, pagamento e contas do sistema principal exigem revisão específica.'}</p>
      <div className="legal-content mt-10 space-y-8 leading-relaxed text-muted">{children}</div>
    </main>
    <Footer />
  </div>;
}
