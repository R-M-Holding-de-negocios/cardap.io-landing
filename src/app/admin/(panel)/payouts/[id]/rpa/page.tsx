'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { RpaDocument, type Rpa } from '@/components/platform-admin/RpaDocument';

export default function AdminPayoutRpa() {
  const { id } = useParams<{ id: string }>(), [rpa, setRpa] = useState<Rpa | null>(null), [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const response = await fetch(`/api/platform-admin/payouts/${encodeURIComponent(id)}/rpa`, { cache: 'no-store' }), data = await response.json();
        if (!alive) return;
        if (response.ok) setRpa(data.rpa); else setError(data.error || 'Não foi possível abrir o RPA.');
      } catch { if (alive) setError('Não foi possível abrir o RPA.'); }
    })();
    return () => { alive = false; };
  }, [id]);
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center gap-3 print:hidden">
      <Link href="/admin/payouts" className="inline-flex min-h-11 items-center rounded-full border border-outline bg-white px-4 font-bold">Voltar para Repasses</Link>
      {rpa && <button type="button" onClick={() => window.print()} className="min-h-11 rounded-full bg-action px-4 font-bold text-white">Imprimir ou salvar em PDF</button>}
    </div>
    {error ? <p role="alert" className="text-red-700">{error}</p> : rpa ? <RpaDocument rpa={rpa} /> : <p>Carregando o RPA…</p>}
  </section>;
}
