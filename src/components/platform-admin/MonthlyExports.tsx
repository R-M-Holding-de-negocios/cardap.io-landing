'use client';
import { useState } from 'react';

export const exportUrl = (kind: 'subscriptions' | 'affiliates', month: string) => `/api/platform-admin/exports/${kind}?month=${month}`;
const thisMonth = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit' }).format(new Date()).slice(0, 7);

// LANC-T1: a planilha que vai para a contadora. Cada download fica na auditoria.
export default function MonthlyExports() {
  const [month, setMonth] = useState(thisMonth);
  const link = 'min-h-11 content-center rounded-full border border-outline px-4 font-bold text-action';
  return <section className="space-y-3 rounded-2xl border border-outline bg-white p-4">
    <h2 className="font-black">Planilhas do mês para a contabilidade</h2>
    <p className="text-sm text-muted">Conferência apenas: nada é enviado à Receita. A de afiliados tem CPF, então mande só para a contadora.</p>
    <div className="flex flex-wrap items-end gap-3">
      <label className="text-sm font-bold">Mês<input type="month" required value={month} onChange={e => setMonth(e.target.value)} className="mt-1 block min-h-11 rounded-xl border border-outline px-3" /></label>
      {month && <><a href={exportUrl('subscriptions', month)} className={link}>Assinaturas (CSV)</a><a href={exportUrl('affiliates', month)} className={link}>Afiliados (CSV)</a></>}
    </div>
  </section>;
}
