'use client';
import { useCallback, useEffect, useState } from 'react';
import TaxProfileFields from '@/components/partner/TaxProfileFields';
import { taxProfileBody, taxProfileStatus, type TaxProfile } from '@/lib/affiliate-tax-profile';

const card = 'space-y-3 rounded-3xl border border-outline bg-white p-6';

// Prioridade 2, parte B: o afiliado preenche; a equipe confere antes do primeiro repasse.
export function TaxProfileForm({ profile, onSaved }: { profile: TaxProfile; onSaved: (profile: TaxProfile) => void }) {
  const [value, setValue] = useState(profile), [busy, setBusy] = useState(false), [error, setError] = useState(''), [saved, setSaved] = useState(false);
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setSaved(false);
    try {
      const response = await fetch('/api/affiliates/tax-profile', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(taxProfileBody(value)) });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Não foi possível salvar.');
      setValue(data.profile); setSaved(true); onSaved(data.profile);
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar.'); }
    finally { setBusy(false); }
  }
  if (!profile.personType) return <section className={card}><h2 className="font-black">Cadastro fiscal</h2><p className="text-sm text-muted">Seu cadastro está sem CPF ou CNPJ. Escreva para contato@mycardap.io para completar.</p></section>;
  return <form onSubmit={save} className={card}>
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-black">Cadastro fiscal</h2><strong className="rounded-full bg-peach px-3 py-1 text-sm">{taxProfileStatus(profile)}</strong></div>
    <p className="text-sm text-muted">Precisamos destes dados para pagar suas comissões. O primeiro repasse só sai depois que você preencher e a nossa equipe conferir. Se você mudar algo, conferimos de novo.</p>
    <p className="text-sm"><span className="font-bold">{profile.personType === 'PF' ? 'CPF' : 'CNPJ'}:</span> {profile.document}</p>
    <TaxProfileFields value={value} onChange={setValue} />
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {saved && <p role="status" className="text-sm font-bold">Cadastro fiscal salvo.</p>}
    <button disabled={busy} className="min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50">{busy ? 'Salvando…' : 'Salvar cadastro fiscal'}</button>
  </form>;
}

export default function PartnerTaxProfile() {
  const [profile, setProfile] = useState<TaxProfile | null>(null), [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    setFailed(false);
    try { const response = await fetch('/api/affiliates/tax-profile', { cache: 'no-store' }); if (!response.ok) throw Error(); setProfile((await response.json()).profile); } catch { setFailed(true); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  if (profile) return <TaxProfileForm profile={profile} onSaved={setProfile} />;
  return <section className={card}><h2 className="font-black">Cadastro fiscal</h2>{failed ? <p role="alert" className="text-sm text-red-700">Não foi possível carregar. <button type="button" onClick={() => void load()} className="font-bold underline">Tentar de novo</button></p> : <p className="text-sm text-muted">Carregando…</p>}</section>;
}
