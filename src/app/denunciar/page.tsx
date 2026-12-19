import type { Metadata } from 'next';
import LandingHeader from '@/components/landing/LandingHeader';
import LandingFooter from '@/components/landing/LandingFooter';
import ReportForm from './ReportForm';
import '@/app/landing.css';

export const metadata: Metadata = { title: 'Fazer uma denúncia | cardap.io', description: 'Avise o cardap.io sobre golpe, conteúdo ilegal ou risco em um restaurante. Não precisa ter conta.' };

export default function ReportPage() {
  return <div className="lp">
    <LandingHeader />
    <main className="lp-wrap" style={{ maxWidth: 680, paddingTop: 48, paddingBottom: 80 }}>
      <h1 style={{ marginBottom: 12 }}>Fazer uma denúncia</h1>
      <p style={{ marginBottom: 28 }}>Viu algo errado em um restaurante que usa o cardap.io? Conte aqui. Você não precisa ter conta nem dizer quem é, e recebe um protocolo na hora.</p>
      <ReportForm />
    </main>
    <LandingFooter />
  </div>;
}
