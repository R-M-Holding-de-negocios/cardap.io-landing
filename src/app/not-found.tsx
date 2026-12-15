import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Navbar from '@/components/public/Navbar';
import Footer from '@/components/public/Footer';

/** Página não encontrada, no visual do site. */
export default function NotFound() {
  return (
    <div className="presentation-theme site-theme flex min-h-screen flex-col bg-cream text-ink">
      <Navbar />
      <main className="flex flex-1 items-center px-5 py-16">
        <section className="mx-auto max-w-xl text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-action">Erro 404</p>
          <h1 className="mt-3">Página não encontrada</h1>
          <p className="mt-4 text-muted">O endereço pode ter mudado ou não existe mais.</p>
          <Link href="/" className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-action px-6 py-3 font-bold">
            Voltar ao início <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
