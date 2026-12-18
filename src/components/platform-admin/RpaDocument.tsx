// Recibo de Pagamento a Autônomo do afiliado com CPF. Tudo vem do que foi gravado na aprovação do repasse.
import { dateText, monthText } from '@/lib/platform-admin-lists';
import { money } from '@/lib/payout-taxes';

export type Rpa = {
  id: string; period: string; paidAt: string; reference: string | null; grossCents: number; inssCents: number; irrfCents: number; issCents: number; otherCents: number; netCents: number;
  company: { name: string; cnpj: string; city: string }; person: { name: string; document: string; nit: string | null };
};
export function RpaDocument({ rpa }: { rpa: Rpa }) {
  const lines: [string, string][] = [['Valor bruto', money(rpa.grossCents)], ['INSS', `− ${money(rpa.inssCents)}`], ['Imposto de Renda (IRRF)', `− ${money(rpa.irrfCents)}`],
    ...(rpa.issCents ? [['ISS', `− ${money(rpa.issCents)}`] as [string, string]] : []), ...(rpa.otherCents ? [['Outras retenções', `− ${money(rpa.otherCents)}`] as [string, string]] : [])];
  return <article className="print-card mx-auto max-w-3xl space-y-6 rounded-2xl border border-outline bg-white p-8 text-ink">
    <header><h1 className="text-2xl font-black">Recibo de Pagamento a Autônomo (RPA)</h1><p className="text-sm text-muted">Repasse {rpa.id}</p></header>
    <section className="grid gap-4 text-sm sm:grid-cols-2">
      <div><h2 className="!text-base font-black">Empresa que paga</h2><p>{rpa.company.name}</p><p>CNPJ {rpa.company.cnpj}</p><p>{rpa.company.city}</p></div>
      <div><h2 className="!text-base font-black">Quem recebe</h2><p>{rpa.person.name}</p><p>CPF {rpa.person.document}</p><p>NIT/PIS {rpa.person.nit || 'não informado'}</p></div>
    </section>
    <p className="text-sm">Comissões por indicação de restaurantes ao cardap.io. Competência {monthText(rpa.period)}. Pago em {dateText(rpa.paidAt)}.{rpa.reference && <span className="break-all"> Pix {rpa.reference}.</span>}</p>
    <table className="w-full text-sm"><tbody>{lines.map(([label, value]) => <tr key={label} className="border-t border-outline"><th scope="row" className="py-2 text-left font-normal">{label}</th><td className="py-2 text-right">{value}</td></tr>)}
      <tr className="border-y border-outline font-black"><th scope="row" className="py-2 text-left">Valor líquido pago</th><td className="py-2 text-right">{money(rpa.netCents)}</td></tr></tbody></table>
    <div className="grid gap-10 pt-12 text-center text-sm sm:grid-cols-2"><p className="border-t border-outline pt-2">Assinatura de quem recebe<br />{rpa.person.name}</p><p className="border-t border-outline pt-2">Assinatura da empresa<br />{rpa.company.name}</p></div>
  </article>;
}
