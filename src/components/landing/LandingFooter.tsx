import Image from 'next/image';
import Link from 'next/link';
import CookiePreferencesButton from '@/components/public/CookiePreferencesButton';
import { AFFILIATES_OPEN } from '@/lib/affiliate-program';
import { PRELAUNCH, WAITLIST_ANCHOR } from '@/lib/prelaunch';
import { productUrl, signupUrl } from '@/lib/product-url';
import '@/app/landing.css';

/** Rodapé do site: só links que existem. `home`: ver LandingHeader. */
export default function LandingFooter({ home = false }: { home?: boolean }) {
  const base = home ? '' : '/';
  return (
    <footer className="lp-footer">
      <div className="lp-wrap">
        <div className="lp-footer-top">
          <div>
            <Image src="/logo-cardapio-dark.png" alt="cardap.io" width={120} height={40} loading="lazy" />
            <p>Cardápio digital, atendimento do salão e gestão do restaurante.</p>
          </div>
          <nav aria-label="Página">
            <p className="lp-footer-title">Página</p>
            <a href={`${base}#cardapio`}>Cardápio</a>
            <a href={`${base}#atendimento`}>Atendimento</a>
            <a href={`${base}#gestao`}>Gestão</a>
            <a href={`${base}#planos`}>Planos</a>
            <a href={`${base}#duvidas`}>Dúvidas</a>
          </nav>
          {PRELAUNCH ? <nav aria-label="Lista de espera">
            <p className="lp-footer-title">Lançamento</p>
            <Link href={WAITLIST_ANCHOR}>Lista de espera</Link>
            {AFFILIATES_OPEN && <><Link href="/parceiros">Programa de parceiros</Link>
            <Link href="/partner/login">Portal do parceiro</Link></>}
          </nav> : <><nav aria-label="Acesso">
            <p className="lp-footer-title">Acesso</p>
            <Link href={productUrl('/login')}>Entrar no sistema</Link>
            <Link href={signupUrl()}>Criar conta</Link>
            <Link href={productUrl('/atendimento')}>Suporte</Link>
          </nav>
          {AFFILIATES_OPEN && <nav aria-label="Parceiros">
            <p className="lp-footer-title">Parceiros</p>
            <Link href="/parceiros">Programa de parceiros</Link>
            <Link href="/partner/login">Portal do parceiro</Link>
          </nav>}</>}
        </div>
        <div className="lp-footer-bottom">
          <p>© {new Date().getFullYear()} cardap.io</p>
          <nav aria-label="Termos e privacidade">
            <Link href="/termos-de-uso">Termos de Uso</Link>
            <Link href="/politica-de-privacidade">Privacidade</Link>
            <Link href="/politica-de-cookies">Cookies</Link>
            <Link href="/termos-do-cliente">Termos do cliente</Link>
            <Link href="/termos-de-afiliados">Termos de afiliados</Link>
            {!PRELAUNCH && <Link href="/denunciar">Denunciar</Link>}
            <CookiePreferencesButton />
          </nav>
        </div>
      </div>
    </footer>
  );
}
