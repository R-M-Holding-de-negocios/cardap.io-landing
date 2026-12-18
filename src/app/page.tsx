import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BellRing, Boxes, Check, CircleCheck, ClipboardList, Plus, ReceiptText, Tv, Users } from 'lucide-react';
import LandingHeader from '@/components/landing/LandingHeader';
import LandingFooter from '@/components/landing/LandingFooter';
import MenuShowcase from '@/components/landing/MenuShowcase';
import ManagementTabs from '@/components/landing/ManagementTabs';
import Waitlist from '@/components/landing/Waitlist';
import { PRELAUNCH, WAITLIST_ANCHOR } from '@/lib/prelaunch';
import { planSignupUrl, signupUrl, type PlanId } from '@/lib/product-url';
import './landing.css';

// Página inicial do site, refeita pelo briefing do João de 14/12/2026 (assets/landing-cardapio.md).
// Tudo o que aparece nas imagens é o sistema real, com o restaurante de demonstração: os números
// das telas são exemplo da interface, não resultado comercial do cardap.io.

// Avisos ilustrativos ao redor do celular do garçom. Não vêm de nenhum evento do sistema.
const NOTICES = [
  { Icon: BellRing, text: 'Mesa 04 chamou o garçom' },
  { Icon: ReceiptText, text: 'Mesa 08 pediu a conta' },
  { Icon: CircleCheck, text: 'Pedido entregue' },
];

// O que cada recurso faz e em que plano ele entra (frontend/src/lib/billing-plans.ts, no sistema).
const FEATURES = [
  { Icon: Boxes, title: 'Estoque', plan: 'Plano Pro', text: 'Acompanhe a baixa de ingredientes e veja o que precisa repor.' },
  { Icon: ClipboardList, title: 'Fichas técnicas', plan: 'Plano Pro', text: 'Consulte os ingredientes e o custo de cada prato.' },
  { Icon: Users, title: 'Equipe e permissões', plan: '', text: 'Defina o que cada pessoa pode acessar.' },
  { Icon: Tv, title: 'Modo TV', plan: 'Planos Essencial e Pro', text: 'Deixe os chamados do salão à vista da equipe.' },
];
// Exemplo do que a tela de estoque mostra, com insumos do restaurante de demonstração.
const STOCK_EXAMPLE = [
  { name: 'Tomate', status: 'Repor', low: true },
  { name: 'Cogumelos frescos', status: 'Repor', low: true },
  { name: 'Pão brioche', status: 'Em dia', low: false },
];

// Preços, descrições e recursos copiados da fonte oficial: BILLING_PLANS, no repositório do sistema.
const PLANS = [
  {
    id: 'basic',
    name: 'Básico',
    price: 'R$ 59',
    description: 'Para organizar o cardápio digital e receber pedidos das mesas.',
    features: [
      'Cardápio acessado por QR Code ou NFC',
      'Modelos Cinema, Imersivo, Editorial e Vitrine',
      'Cadastro de categorias e produtos',
      'Fotos, vídeos e controle de disponibilidade dos produtos',
      'Pedidos enviados ao painel do restaurante',
      'Pedido de conta pelo celular do cliente',
    ],
    action: 'Continuar com o Básico',
  },
  {
    id: 'essential',
    name: 'Essencial',
    price: 'R$ 89',
    description: 'Para oferecer mais opções de cardápio e acompanhar o atendimento da equipe.',
    features: [
      'Tudo do Básico',
      'Modelos Crush, Passarela, Conversas & Status e Reels',
      'Chamadas de garçom',
      'Fila de atendimento no celular da equipe e na TV',
      'Relatórios por período ou turno',
      'Exportação de relatórios em CSV',
    ],
    action: 'Continuar com o Essencial',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 'R$ 129',
    description: 'Para vender também pelo seu próprio delivery e conectar tudo à gestão.',
    features: [
      'Tudo do Essencial',
      'Cardápio online próprio, com entrega e retirada',
      'Pedidos do delivery no painel, com acompanhamento para o cliente',
      'Controle de estoque e inventários',
      'Cadastro e acompanhamento de fornecedores',
      'Pedidos de compra e recebimentos',
    ],
    action: 'Continuar com o Pro',
  },
];

const FAQS = [
  ...(PRELAUNCH ? [{ q: 'Quando posso começar a usar?', a: 'O cardap.io ainda não abriu para novos restaurantes. Entre na lista de espera e chamamos você pelo WhatsApp quando abrir.' }] : []),
  { q: 'Como o cliente acessa o cardápio?', a: 'Ele lê o QR Code da mesa ou aproxima o celular da etiqueta NFC. O cardápio abre no navegador, sem instalar aplicativo.' },
  { q: 'Como a equipe recebe os chamados das mesas?', a: 'Pedido, chamada de garçom e pedido de conta entram na mesma fila, por ordem de espera. Nos planos Essencial e Pro, a fila aparece também na TV e no celular do garçom, que entra com um PIN.' },
  { q: 'Posso personalizar a aparência do cardápio?', a: 'Sim. São 8 modelos de cardápio, e você troca o modelo e as cores no painel quando quiser. O Básico traz quatro modelos; o Essencial e o Pro trazem os oito.' },
  { q: 'Como acompanho os pedidos online?', a: 'No plano Pro, sua loja ganha um link próprio para entrega e retirada. Os pedidos chegam ao painel separados por etapa: novos, aceitos, em preparo e prontos para sair.' },
  { q: 'Quais informações aparecem nos relatórios?', a: 'Nos planos Essencial e Pro: vendas, número de pedidos, ticket médio e tempo de atendimento, por período ou por turno, com exportação em CSV. Com as fichas técnicas do plano Pro, aparece também o custo dos pratos vendidos.' },
];

function StartButton() {
  return PRELAUNCH
    ? <a href="#lista" className="lp-btn lp-btn-primary">Entrar na lista de espera<ArrowRight aria-hidden="true" /></a>
    : <Link href={signupUrl()} className="lp-btn lp-btn-primary">Começar agora<ArrowRight aria-hidden="true" /></Link>;
}

export default function HomePage() {
  return (
    <div className="lp">
      <a href="#conteudo" className="lp-skip">Ir para o conteúdo</a>
      <LandingHeader home />
      <main id="conteudo">

        {/* Abertura */}
        <section className="lp-hero">
          <div className="lp-wrap">
            <div className="lp-hero-copy">
              {PRELAUNCH && <p className="lp-eyebrow">Em breve</p>}
              <h1>Seu restaurante inteiro.<br className="lp-wide-only" /> Em uma única plataforma.</h1>
              <p>Do pedido no celular ao controle do estoque, acompanhe o salão, as entregas e as vendas em um só lugar.</p>
              <div className="lp-actions">
                <StartButton />
                <a href="#cardapio" className="lp-btn lp-btn-ghost">Ver modelos de cardápio</a>
              </div>
            </div>
            {/* O briefing previa uma capa única; ela é montada aqui com as duas capturas que vieram. */}
            <div className="lp-hero-visual" role="img" aria-label="Painel de pedidos do restaurante no notebook e cardápio digital no celular.">
              <div className="lp-glow" aria-hidden="true" />
              {/* <img> de propósito: as imagens não passam pelo otimizador do Next, então só assim o celular baixa a versão menor. */}
              {/* eslint-disable @next/next/no-img-element */}
              <img className="lp-hero-notebook" src="/landing/pedidos-notebook.webp" srcSet="/landing/pedidos-notebook-1200.webp 1200w, /landing/pedidos-notebook.webp 1672w" alt="" width={1672} height={928} sizes="(min-width: 1100px) 900px, 96vw" loading="eager" fetchPriority="high" />
              <img className="lp-hero-phone" src="/landing/explorar.webp" srcSet="/landing/explorar-400.webp 400w, /landing/explorar.webp 810w" alt="" width={810} height={1296} sizes="(min-width: 1100px) 250px, 28vw" loading="eager" />
              {/* eslint-enable @next/next/no-img-element */}
            </div>
          </div>
        </section>

        {/* Lista de espera, só antes do lançamento */}
        {PRELAUNCH && (
          <section id="lista" className="lp-section lp-band lp-waitlist">
            <div className="lp-wrap lp-split">
              <div className="lp-copy">
                <h2>Seja avisado quando o cardap.io abrir.</h2>
                <p>Estamos nos últimos ajustes. Deixe seu contato e chamamos você pelo WhatsApp assim que der para começar.</p>
              </div>
              <Waitlist />
            </div>
          </section>
        )}

        {/* Cardápio digital */}
        <section id="cardapio" className="lp-section">
          <div className="lp-wrap lp-split">
            <div className="lp-copy">
              <p className="lp-eyebrow">Cardápio digital</p>
              <h2>Um cardápio que dá vontade de pedir.</h2>
              <p>O cliente acessa o cardápio por QR Code ou NFC, explora os pratos e faz o pedido pelo celular. Você escolhe a apresentação que combina com o seu restaurante.</p>
            </div>
            <MenuShowcase />
          </div>
        </section>

        {/* Atendimento */}
        <section id="atendimento" className="lp-section lp-band">
          <div className="lp-wrap lp-split lp-split-visual-first">
            <div className="lp-waiter">
              <div className="lp-waiter-phone">
                <Image src="/landing/garcom.webp" alt="Tela do garçom com as mesas que ele assumiu e os itens pendentes de entrega." width={339} height={540} sizes="320px" loading="lazy" />
              </div>
              <ul className="lp-notices" aria-label="Exemplo de atendimento">
                {NOTICES.map(({ Icon, text }) => <li key={text}><Icon aria-hidden="true" /><span>{text}</span></li>)}
              </ul>
              <p className="lp-example">Avisos de exemplo</p>
            </div>
            <div className="lp-copy">
              <p className="lp-eyebrow">Atendimento</p>
              <h2>Veja quem chamou e quem já está atendendo.</h2>
              <p>A equipe acompanha os chamados por ordem de espera, assume a mesa e confirma a entrega dos itens pelo celular.</p>
              <p className="lp-plan">Planos Essencial e Pro</p>
            </div>
          </div>
        </section>

        {/* Gestão */}
        <section id="gestao" className="lp-section">
          <div className="lp-wrap">
            <div className="lp-copy lp-copy-center">
              <p className="lp-eyebrow">Gestão</p>
              <h2>Do pedido ao resultado do mês.</h2>
            </div>
            <ManagementTabs />
          </div>
        </section>

        {/* Recursos complementares */}
        <section className="lp-section lp-band">
          <div className="lp-wrap">
            <div className="lp-copy">
              <h2>O que acontece depois de cada pedido?</h2>
            </div>
            <div className="lp-features">
              {FEATURES.map(({ Icon, title, plan, text }, index) => (
                <article key={title} className={index === 0 ? 'lp-feature lp-feature-main' : 'lp-feature'}>
                  <Icon aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                  {index === 0 && (
                    <ul className="lp-stock" aria-label="Exemplo de estoque">
                      <li className="lp-example">Exemplo</li>
                      {STOCK_EXAMPLE.map(item => <li key={item.name}><span>{item.name}</span><span data-low={item.low}>{item.status}</span></li>)}
                    </ul>
                  )}
                  {plan && <p className="lp-plan">{plan}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Planos */}
        <section id="planos" className="lp-section">
          <div className="lp-wrap">
            <div className="lp-copy lp-copy-center">
              <p className="lp-eyebrow">Planos</p>
              <h2>Um plano para cada momento do restaurante.</h2>
              <p>Mensal, sem fidelidade e sem taxa por pedido. Você cancela pelo painel quando quiser.</p>
            </div>
            <div className="lp-plans">
              {PLANS.map((plan) => (
                <article key={plan.id} className="lp-plan-column" data-full={plan.id === 'pro'}>
                  <div className="lp-plan-head">
                    <h3>{plan.name}</h3>
                    {plan.id === 'pro' && <span className="lp-plan-tag">Mais completo</span>}
                  </div>
                  <p className="lp-price"><strong>{plan.price}</strong><span> por mês</span></p>
                  <p className="lp-plan-description">{plan.description}</p>
                  <ul>
                    {plan.features.map(feature => <li key={feature}><Check aria-hidden="true" /><span>{feature}</span></li>)}
                  </ul>
                  <Link href={PRELAUNCH ? WAITLIST_ANCHOR : planSignupUrl(plan.id as PlanId)} className={plan.id === 'pro' ? 'lp-btn lp-btn-primary' : 'lp-btn lp-btn-ghost'}>{PRELAUNCH ? 'Entrar na lista de espera' : plan.action}<ArrowRight aria-hidden="true" /></Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Perguntas frequentes */}
        <section id="duvidas" className="lp-section lp-band">
          <div className="lp-wrap lp-faq">
            <div className="lp-copy">
              <p className="lp-eyebrow">Dúvidas</p>
              <h2>Perguntas frequentes</h2>
            </div>
            <div className="lp-faq-list">
              {FAQS.map(({ q, a }) => (
                <details key={q}>
                  <summary><span>{q}</span><Plus aria-hidden="true" /></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Fechamento */}
        <section className="lp-section lp-closing">
          <div className="lp-wrap">
            <div className="lp-glow" aria-hidden="true" />
            <h2>Menos tempo organizando pedidos.<br className="lp-wide-only" /> Mais tempo para atender.</h2>
            <StartButton />
          </div>
        </section>
      </main>
      <LandingFooter home />
    </div>
  );
}
