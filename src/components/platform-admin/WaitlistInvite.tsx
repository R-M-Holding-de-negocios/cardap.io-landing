'use client';
// Convite pessoal da lista de espera, no chamado do Atendimento. O sistema não manda nada: o botão abre o
// WhatsApp do admin com a mensagem pronta.
import { useState } from 'react';
import { PRELAUNCH, PUBLIC_ORIGIN } from '@/lib/prelaunch';
import { inviteLink, inviteMessage, whatsappInviteUrl } from '@/lib/waitlist-invite';
import { dateTimeText } from '@/lib/platform-admin-lists';

type Ticket = { name?: string; whatsapp?: string; affiliateCode?: string; invite?: { createdAt?: string }; signedUp?: { at?: string; establishmentId?: string } };

export default function WaitlistInvite({ id, ticket }: { id: string; ticket: Ticket }) {
  const [link, setLink] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [copied, setCopied] = useState(false);
  if (ticket.signedUp) return <section className="rounded-2xl bg-emerald-50 p-4 text-sm"><strong>Já se cadastrou</strong> em {dateTimeText(ticket.signedUp.at || null)}.</section>;
  async function generate() {
    if (ticket.invite && !confirm('Gerar um novo convite? O link enviado antes deixa de funcionar.')) return;
    setBusy(true); setError(''); setCopied(false);
    try {
      const response = await fetch(`/api/platform-admin/support/${encodeURIComponent(id)}/invite`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setError(data.error || 'Não foi possível gerar o convite.'); return; }
      // Antes do lançamento o link aponta para este mesmo endereço, para testar; depois, para o site.
      setLink(inviteLink(PRELAUNCH ? window.location.origin : PUBLIC_ORIGIN, data.token));
    } catch { setError('Sem conexão. Tente de novo.'); } finally { setBusy(false); }
  }
  const text = link ? inviteMessage(ticket.name || '', link) : '';
  return <section className="space-y-3 rounded-2xl border border-outline bg-peach p-4 text-sm">
    <h3 className="font-black">Convite para o cadastro</h3>
    <p>O link abre o cadastro já preenchido com os dados da lista{ticket.affiliateCode ? <> e com o afiliado <strong>{ticket.affiliateCode}</strong></> : ''}. Cada contato tem o seu link; ele vale até o cadastro ser feito.</p>
    {ticket.invite && !link && <p className="text-muted">Convite gerado em {dateTimeText(ticket.invite.createdAt || null)}. O link só aparece na hora em que é gerado; para reenviar, gere outro.</p>}
    {!link && <button type="button" disabled={busy} onClick={() => void generate()} className="min-h-11 rounded-full bg-action px-5 font-bold text-white disabled:opacity-60">{busy ? 'Gerando…' : ticket.invite ? 'Gerar novo convite' : 'Gerar convite'}</button>}
    {link && <div className="space-y-2">
      <p className="break-all rounded-xl bg-white p-3 font-mono text-xs">{link}</p>
      <div className="flex flex-wrap gap-2">
        {ticket.whatsapp && <a href={whatsappInviteUrl(ticket.whatsapp, text)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-emerald-700 px-5 font-bold text-white">Enviar no WhatsApp</a>}
        <button type="button" onClick={() => void navigator.clipboard.writeText(text).then(() => setCopied(true))} className="min-h-11 rounded-full border border-outline bg-white px-5 font-bold">{copied ? 'Mensagem copiada' : 'Copiar mensagem'}</button>
      </div>
    </div>}
    {error && <p role="alert" className="font-bold text-red-700">{error}</p>}
  </section>;
}
