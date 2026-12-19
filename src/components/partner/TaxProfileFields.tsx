'use client';
import { TAX_REGIMES, type TaxProfile } from '@/lib/affiliate-tax-profile';

const field = 'mt-1 block min-h-11 w-full rounded-xl border border-outline bg-white p-3';

/** Os mesmos campos no portal do afiliado e na conferência do admin. */
export default function TaxProfileFields({ value, onChange }: { value: TaxProfile; onChange: (value: TaxProfile) => void }) {
  const person = value.personType === 'PF';
  return <div className="grid gap-3 sm:grid-cols-2">
    <label className="block text-sm font-bold">{person ? 'Nome completo' : 'Razão social'}<input required minLength={3} maxLength={160} value={value.legalName} onChange={e => onChange({ ...value, legalName: e.target.value })} className={field} /></label>
    {person
      ? <label className="block text-sm font-bold">NIT/PIS (opcional)<input inputMode="numeric" maxLength={14} value={value.nit} onChange={e => onChange({ ...value, nit: e.target.value })} className={field} /><span className="font-normal text-muted">11 números. Se não tiver à mão, deixe em branco. Está na carteira de trabalho digital e no aplicativo Meu INSS.</span></label>
      : <label className="block text-sm font-bold">Regime tributário<select required value={value.taxRegime} onChange={e => onChange({ ...value, taxRegime: e.target.value })} className={field}><option value="">Escolha</option>{TAX_REGIMES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>}
    <label className="block text-sm font-bold">Inscrição municipal (opcional)<input maxLength={30} value={value.municipalRegistration} onChange={e => onChange({ ...value, municipalRegistration: e.target.value })} className={field} /></label>
  </div>;
}
