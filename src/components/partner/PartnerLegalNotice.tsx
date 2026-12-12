'use client';
// Faixa do portal do afiliado quando um documento legal mudou e falta o aceite (spec
// Anfc-Cardapios/docs/superpowers/specs/2026-12-12-aceite-versionado-design.md, seção 5). Não trava nada.
import { useEffect, useState } from 'react';
import { NAME, acceptPending, loadPending, noticeLine, type PendingDocument } from '@/lib/legal-notice';

const BASE = '/api/affiliates';

export function PartnerLegalNoticeView({ pending, busy, error, onAccept }: { pending: PendingDocument[]; busy: boolean; error: string | null; onAccept: () => void }) {
  if (!pending.length) return null;
  return <div role="status" className="flex flex-col justify-between gap-3 rounded-3xl border-2 border-amber-300 bg-amber-50 p-5 text-amber-900 sm:flex-row sm:items-center">
    <div className="space-y-1">
      {pending.map(item => <p key={item.document} className="text-sm font-bold">{noticeLine(item)}{' '}
        <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`Ler o texto: ${NAME[item.document]}`} className="underline">Ler o texto</a></p>)}
      {error && <p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
    </div>
    <button type="button" onClick={onAccept} disabled={busy} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-action px-5 font-bold text-white disabled:opacity-60">Li e aceito</button>
  </div>;
}

export default function PartnerLegalNotice() {
  const [pending, setPending] = useState<PendingDocument[]>([]), [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    void loadPending(fetch, BASE).then(items => { if (alive) setPending(items); });
    return () => { alive = false; };
  }, []);
  const accept = async () => {
    setBusy(true);
    const result = await acceptPending(fetch, pending, BASE);
    setPending(result.pending); setError(result.error); setBusy(false);
  };
  return <PartnerLegalNoticeView pending={pending} busy={busy} error={error} onAccept={accept} />;
}
