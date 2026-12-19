'use client';
import { useCallback, useEffect, useState } from 'react';

export type PixState = { masked: string | null; type: string | null; pending: boolean; changedAt: string | null };
const card = 'space-y-3 rounded-3xl border border-outline bg-white p-6', field = 'mt-1 block min-h-11 w-full rounded-xl border border-outline p-3';

// LANC-T1: trocar a chave exige a senha, cancela o repasse aprovado e espera a equipe conferir o titular.
export function PixKeyForm({ pix, onSaved }: { pix: PixState; onSaved: (pix: PixState) => void }) {
  const [pixKey, setPixKey] = useState(''), [currentPassword, setPassword] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [saved, setSaved] = useState(false);
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setSaved(false);
    try {
      const response = await fetch('/api/affiliates/pix-key', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pixKey, currentPassword }) });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Não foi possível trocar a chave.');
      setPixKey(''); setPassword(''); setSaved(true); onSaved(data.pix);
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível trocar a chave.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={save} className={card}>
    <h2 className="font-black">Chave Pix para receber</h2>
    <p className="text-sm"><span className="font-bold">Chave atual:</span> {pix.masked || 'não informada'}</p>
    {pix.pending && <p role="note" className="text-sm font-bold">Estamos conferindo o titular da chave nova. O repasse espera essa conferência.</p>}
    <p className="text-sm text-muted">A conta precisa estar no seu nome ou no da sua empresa. Se houver um repasse aprovado, ele volta para conferência.</p>
    <label className="block text-sm font-bold">Nova chave Pix<input required maxLength={140} autoComplete="off" placeholder="CPF, CNPJ, e-mail, +55 com DDD ou chave aleatória" value={pixKey} onChange={e => setPixKey(e.target.value)} className={field} /></label>
    <label className="block text-sm font-bold">Sua senha<input type="password" required autoComplete="current-password" value={currentPassword} onChange={e => setPassword(e.target.value)} className={field} /></label>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {saved && <p role="status" className="text-sm font-bold">Chave salva. Enviamos um aviso para o seu e-mail.</p>}
    <button disabled={busy} className="min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50">{busy ? 'Salvando…' : 'Trocar chave Pix'}</button>
  </form>;
}

export default function PartnerPixKey() {
  const [pix, setPix] = useState<PixState | null>(null), [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    setFailed(false);
    try { const response = await fetch('/api/affiliates/pix-key', { cache: 'no-store' }); if (!response.ok) throw Error(); setPix((await response.json()).pix); } catch { setFailed(true); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  if (pix) return <PixKeyForm pix={pix} onSaved={setPix} />;
  return <section className={card}><h2 className="font-black">Chave Pix para receber</h2>{failed ? <p role="alert" className="text-sm text-red-700">Não foi possível carregar. <button type="button" onClick={() => void load()} className="font-bold underline">Tentar de novo</button></p> : <p className="text-sm text-muted">Carregando…</p>}</section>;
}
