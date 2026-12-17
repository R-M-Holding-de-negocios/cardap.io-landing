'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { PRELAUNCH, WAITLIST_ANCHOR } from '@/lib/prelaunch';
import { productUrl, signupUrl } from '@/lib/product-url';
import '@/app/landing.css';

const LINKS = [
  { id: 'cardapio', label: 'Cardápio' },
  { id: 'atendimento', label: 'Atendimento' },
  { id: 'gestao', label: 'Gestão' },
  { id: 'planos', label: 'Planos' },
  { id: 'duvidas', label: 'Dúvidas' },
];

/**
 * Cabeçalho fixo do site. No celular os links ficam num menu recolhível.
 * `home`: na página inicial as âncoras rolam a própria página; nas outras, voltam para ela.
 */
export default function LandingHeader({ home = false }: { home?: boolean }) {
  const base = home ? '' : '/';
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); buttonRef.current?.focus(); }
    };
    // Passou para a largura de desktop com o menu aberto: fecha, porque o painel some.
    const wide = window.matchMedia('(min-width: 960px)');
    const onWide = () => { if (wide.matches) setOpen(false); };
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => { document.removeEventListener('keydown', onKey); wide.removeEventListener('change', onWide); };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="lp-header">
      <div className="lp-wrap lp-header-row">
        <Link href="/" className="lp-logo" aria-label="cardap.io, início">
          <Image src="/logo-cardapio-dark.png" alt="cardap.io" width={108} height={36} loading="eager" />
        </Link>
        <nav className="lp-nav" aria-label="Seções da página">
          {LINKS.map(link => <a key={link.id} href={`${base}#${link.id}`}>{link.label}</a>)}
        </nav>
        <div className="lp-header-actions">
          {!PRELAUNCH && <Link href={productUrl('/login')} className="lp-link-quiet">Entrar</Link>}
          <Link href={PRELAUNCH ? WAITLIST_ANCHOR : signupUrl()} className="lp-btn lp-btn-primary lp-btn-small">{PRELAUNCH ? 'Lista de espera' : 'Começar agora'}</Link>
        </div>
        <button ref={buttonRef} type="button" className="lp-menu-button" aria-expanded={open} aria-controls="lp-menu" onClick={() => setOpen(value => !value)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          <span className="lp-sr">{open ? 'Fechar menu' : 'Abrir menu'}</span>
        </button>
      </div>
      <div id="lp-menu" className="lp-menu" hidden={!open}>
        <nav className="lp-wrap" aria-label="Menu">
          {LINKS.map(link => <a key={link.id} href={`${base}#${link.id}`} onClick={close}>{link.label}</a>)}
          {!PRELAUNCH && <Link href={productUrl('/login')} onClick={close}>Entrar</Link>}
          <Link href={PRELAUNCH ? WAITLIST_ANCHOR : signupUrl()} onClick={close} className="lp-btn lp-btn-primary">{PRELAUNCH ? 'Entrar na lista de espera' : 'Começar agora'}</Link>
        </nav>
      </div>
    </header>
  );
}
