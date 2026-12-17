'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, CircleCheck } from 'lucide-react';

/** (75) 99999-1234 enquanto a pessoa digita; aceita número colado com +55. */
export function formatWhatsapp(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.length > 11 && digits.startsWith('55')) digits = digits.slice(2);
  digits = digits.slice(0, 11);
  if (digits.length < 3) return digits;
  const split = digits.length > 10 ? 7 : 6;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}${digits.length > split ? `-${digits.slice(split)}` : ''}`;
}

/** Código do afiliado que veio no endereço (?ref=), do link /r/<código>. Fora do formato, nada. */
export function referralFromSearch(search: string): string {
  const ref = (new URLSearchParams(search).get('ref') || '').trim().toUpperCase();
  return /^[A-Z0-9]{12}$/.test(ref) ? ref : '';
}

export default function Waitlist() {
  const [whatsapp, setWhatsapp] = useState(''), [sending, setSending] = useState(false);
  const [done, setDone] = useState(false), [error, setError] = useState('');
  const doneRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (done) { doneRef.current?.focus({ preventScroll: true }); doneRef.current?.scrollIntoView({ block: 'center' }); } }, [done]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget), text = (key: string) => String(form.get(key) || '').trim();
    setError('');
    if (!text('name') || !text('restaurantName')) { setError('Preencha o seu nome e o nome do restaurante.'); return; }
    if (whatsapp.replace(/\D/g, '').length < 10) { setError('Confira o WhatsApp: ele precisa ter o DDD e o número.'); return; }
    setSending(true);
    const ref = referralFromSearch(window.location.search);
    try {
      const response = await fetch('/api/public/waitlist', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: text('name'), restaurantName: text('restaurantName'), whatsapp, ...(text('email') ? { email: text('email') } : {}), ...(ref ? { ref } : {}) }),
      });
      if (response.ok) setDone(true);
      else if (response.status === 400) setError('Confira o WhatsApp com DDD e o e-mail, e tente de novo.');
      else if (response.status === 429) setError('Muitas tentativas seguidas. Tente de novo mais tarde.');
      else setError('Não conseguimos guardar agora. Tente de novo em alguns minutos.');
    } catch { setError('Sem conexão. Confira a internet e tente de novo.'); }
    finally { setSending(false); }
  }

  if (done) return (
    <div ref={doneRef} tabIndex={-1} role="status" className="lp-form lp-form-done">
      <CircleCheck aria-hidden="true" />
      <h3>Você está na lista.</h3>
      <p>Quando o cardap.io abrir, chamamos você no WhatsApp {whatsapp}.</p>
    </div>
  );
  return (
    <form onSubmit={submit} className="lp-form" noValidate>
      <label>Seu nome<input name="name" maxLength={100} autoComplete="name" required /></label>
      <label>Nome do restaurante<input name="restaurantName" maxLength={120} autoComplete="organization" required /></label>
      <label>WhatsApp com DDD<input name="whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(00) 00000-0000" value={whatsapp} onChange={event => setWhatsapp(formatWhatsapp(event.target.value))} required /></label>
      <label><span>E-mail <small>(opcional)</small></span><input name="email" type="email" maxLength={254} autoComplete="email" /></label>
      {error && <p role="alert" className="lp-form-error">{error}</p>}
      <button type="submit" disabled={sending} className="lp-btn lp-btn-primary">{sending ? 'Enviando…' : 'Entrar na lista de espera'}{!sending && <ArrowRight aria-hidden="true" />}</button>
      <p className="lp-form-note">Usamos seus dados só para falar com você sobre o cardap.io. Veja a <Link href="/politica-de-privacidade">Política de Privacidade</Link>.</p>
    </form>
  );
}
