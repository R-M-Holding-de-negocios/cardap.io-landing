import Image from 'next/image';
import Link from 'next/link';
import CookiePreferencesButton from '@/components/public/CookiePreferencesButton';
import { productUrl, signupUrl } from '@/lib/product-url';

/** Rodapé da página inicial: só links que existem. */
export default function LandingFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-wrap">
        <div className="lp-footer-top">
          <div>
            <Image src="/logo-cardapio-dark.png" alt="cardap.io" width={120} height={40} loading="lazy" />
            <p>Cardápio digital, atendimento do salão e gestão do restaurante.</p>
          </div>
          <nav aria-label="Página">
            <h2>Página</h2>
            <a href="#cardapio">Cardápio</a>
            <a href="#atendimento">Atendimento</a>
            <a href="#gestao">Gestão</a>
            <a href="#planos">Planos</a>
            <a href="#duvidas">Dúvidas</a>
          </nav>
          <nav aria-label="Acesso">
            <h2>Acesso</h2>
            <Link href={productUrl('/login')}>Entrar no sistema</Link>
            <Link href={signupUrl()}>Criar conta</Link>
            <Link href={productUrl('/atendimento')}>Suporte</Link>
          </nav>
          <nav aria-label="Parceiros">
            <h2>Parceiros</h2>
            <Link href="/parceiros">Programa de parceiros</Link>
            <Link href="/partner/login">Portal do parceiro</Link>
          </nav>
        </div>
        <div className="lp-footer-bottom">
          <p>© {new Date().getFullYear()} cardap.io</p>
          <nav aria-label="Termos e privacidade">
            <Link href="/termos-de-uso">Termos de Uso</Link>
            <Link href="/politica-de-privacidade">Privacidade</Link>
            <Link href="/politica-de-cookies">Cookies</Link>
            <Link href="/termos-do-cliente">Termos do cliente</Link>
            <Link href="/termos-de-afiliados">Termos de afiliados</Link>
            <CookiePreferencesButton />
          </nav>
        </div>
      </div>
    </footer>
  );
}
