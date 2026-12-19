import Link from 'next/link';
import Navbar from '@/components/public/Navbar';
import Footer from '@/components/public/Footer';

export default function PartnersClosed() {
  return <div className="presentation-theme min-h-screen bg-cream flex flex-col"><Navbar />
    <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-5 py-20 sm:px-6">
      <h1 className="text-3xl font-black text-muted sm:text-5xl">O programa de afiliados ainda não abriu</h1>
      <p className="text-muted">No momento não recebemos novas candidaturas.</p>
      <p className="text-muted">Já tem acesso? <Link href="/partner/login" className="inline-flex min-h-11 items-center font-bold text-action underline">Entrar no portal do afiliado</Link></p>
    </main><Footer /></div>;
}
