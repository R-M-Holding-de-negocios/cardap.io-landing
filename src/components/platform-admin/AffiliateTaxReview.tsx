'use client';
import { useState } from 'react';
import TaxProfileFields from '@/components/partner/TaxProfileFields';
import { taxProfileBody, taxProfileStatus, type TaxProfile } from '@/lib/affiliate-tax-profile';

// Prioridade 2, parte B: o admin confere o que o afiliado preencheu. Confirma exatamente o que está na tela.
export default function AffiliateTaxReview({ affiliateId, status, profile, onSaved }: { affiliateId: string; status: string; profile: TaxProfile | null; onSaved: () => void }) {
  const [value, setValue] = useState(profile), [activityChecked, setActivityChecked] = useState(false), [reason, setReason] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function confirm(event: React.FormEvent) {
    event.preventDefault(); if (!value) return; setBusy(true); setError('');
    try {
      const response = await fetch(`/api/platform-admin/affiliates/${encodeURIComponent(affiliateId)}/tax-profile`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...taxProfileBody(value), ...(value.taxRegime === 'mei' ? { activityChecked } : {}), reason }) });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Cadastro não confirmado.');
      setReason(''); onSaved();
    } catch (e) { setError(e instanceof Error ? e.message : 'Cadastro não confirmado.'); }
    finally { setBusy(false); }
  }
  if (!profile || !value || !['approved', 'suspended', 'ended'].includes(status)) return null;
  return <form onSubmit={confirm} className="space-y-3 rounded-xl border border-outline p-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-black">Cadastro fiscal</h3><strong className="rounded-full bg-peach px-3 py-1 text-sm">{taxProfileStatus(profile)}{profile.confirmedAt ? ` em ${new Date(profile.confirmedAt).toLocaleDateString('pt-BR')}` : ''}</strong></div>
    {!profile.personType ? <p className="text-sm text-muted">Este afiliado está sem CPF ou CNPJ no cadastro. Sem isso, não dá para confirmar nem criar repasse.</p> : <>
      <p className="text-sm text-muted">{profile.filled ? 'Confira os dados. Sem esta confirmação, não dá para criar repasse.' : 'O afiliado ainda não preencheu no portal. Você pode preencher por ele, com os dados que ele enviar.'}</p>
      <TaxProfileFields value={value} onChange={setValue} />
      {value.taxRegime === 'mei' && <label className="flex min-h-11 items-center gap-2 text-sm font-bold"><input type="checkbox" required checked={activityChecked} onChange={e => setActivityChecked(e.target.checked)} className="h-5 w-5" />Conferi no Cartão CNPJ que a atividade permite o serviço de indicação</label>}
      <label className="block text-sm font-bold">Motivo<textarea required minLength={3} maxLength={500} placeholder="Ex.: conferi com o documento enviado" value={reason} onChange={e => setReason(e.target.value)} className="mt-1 block w-full rounded-xl border border-outline p-3" /></label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50">{busy ? 'Salvando…' : 'Confirmar cadastro fiscal'}</button>
    </>}
  </form>;
}
