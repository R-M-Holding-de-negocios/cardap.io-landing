'use client';
// LANC-T1: denúncia sem conta. Vira chamado em Atendimento, aba Denúncias, no admin.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { CircleCheck } from 'lucide-react';

export const REPORT_KINDS = [
  ['minor', 'Criança ou adolescente em risco, ou venda de álcool a menor'], ['fraud', 'Golpe ou restaurante falso'], ['health', 'Risco à saúde'],
  ['illegal', 'Conteúdo ou produto ilegal'], ['privacy', 'Uso dos meus dados pessoais'], ['copyright', 'Uso de marca, foto ou vídeo sem permissão'], ['other', 'Outro assunto'],
] as const;

/** O que falta preencher; vazio quando dá para enviar. */
export function reportProblem(category: string, message: string, email: string): string {
  if (!REPORT_KINDS.some(([id]) => id === category)) return 'Escolha o motivo da denúncia.';
  if (message.trim().length < 10) return 'Conte o que aconteceu, com pelo menos 10 letras.';
  return email.trim() && !/^\S+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 'Confira o e-mail ou deixe o campo vazio.' : '';
}

export function ReportDone({ protocol }: { protocol: string }) {
  return <>
    <CircleCheck aria-hidden="true" />
    <h2>Denúncia recebida.</h2>
    <p>Guarde o seu protocolo: <strong style={{ overflowWrap: 'anywhere' }}>{protocol}</strong></p>
    <p>Se você informou um e-mail, a resposta vai para ele.</p>
  </>;
}

export default function ReportForm({ restaurant }: { restaurant?: string }) {
  const [sending, setSending] = useState(false), [protocol, setProtocol] = useState(''), [error, setError] = useState('');
  const doneRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (protocol) doneRef.current?.focus(); }, [protocol]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget), text = (key: string) => String(form.get(key) || '').trim();
    const problem = reportProblem(text('category'), text('message'), text('email'));
    setError(problem);
    if (problem) return;
    setSending(true);
    const optional = Object.fromEntries(['restaurant', 'link', 'email'].filter(text).map(key => [key, text(key)]));
    try {
      const response = await fetch('/api/public/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ category: text('category'), message: text('message'), ...optional }) });
      const body = await response.json().catch(() => null) as { protocol?: string } | null;
      if (response.ok && body?.protocol) setProtocol(body.protocol);
      else setError(response.status === 429 ? 'Muitas tentativas seguidas. Tente de novo mais tarde.' : response.status === 400 ? 'Confira os campos e tente de novo.' : 'Não conseguimos receber agora. Tente de novo em alguns minutos.');
    } catch { setError('Sem conexão. Confira a internet e tente de novo.'); }
    finally { setSending(false); }
  }

  if (protocol) return <div ref={doneRef} tabIndex={-1} role="status" className="lp-form lp-form-done"><ReportDone protocol={protocol} /></div>;
  return <form onSubmit={submit} className="lp-form" noValidate>
    <label>Motivo<select name="category" defaultValue="" required><option value="">Escolha</option>{REPORT_KINDS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
    <label>O que aconteceu<textarea name="message" rows={6} maxLength={4000} required /></label>
    <label><span>Restaurante <small>(opcional)</small></span><input name="restaurant" maxLength={120} defaultValue={restaurant} /></label>
    <label><span>Endereço da página <small>(opcional)</small></span><input name="link" maxLength={500} /></label>
    <label><span>Seu e-mail, se quiser resposta <small>(opcional)</small></span><input name="email" type="email" maxLength={254} autoComplete="email" /></label>
    {error && <p role="alert" className="lp-form-error">{error}</p>}
    <button type="submit" disabled={sending} className="lp-btn lp-btn-primary">{sending ? 'Enviando…' : 'Enviar denúncia'}</button>
    <p className="lp-form-note">Não envie cópia de material de abuso de crianças: basta dizer onde ele está. Se alguém corre perigo agora, ligue 190. Veja a <Link href="/politica-de-privacidade">Política de Privacidade</Link>.</p>
  </form>;
}
