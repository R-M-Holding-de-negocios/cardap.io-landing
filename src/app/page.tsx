'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/public/Navbar';
import Footer from '@/components/public/Footer';
import LiveDemoSimulator from '@/components/public/LiveDemoSimulator';
import ProductPreview from '@/components/public/ProductPreview';
import RotatingText from '@/components/public/react-bits/RotatingText';
import PixelCard from '@/components/public/react-bits/PixelCard';
import LandingThemeProvider from '@/components/public/LandingThemeProvider';
import ProWaitlist from '@/components/public/ProWaitlist';
import { LANDING_ICONS } from '@/lib/landing-assets';
import { planSignupUrl, signupUrl, type PlanId } from '@/lib/product-url';
import { Sparkles, ArrowRight, CheckCircle2, QrCode, Smartphone, Tv, HelpCircle, Utensils, ClipboardList, Users, PackageCheck, ShoppingBag, Heart, KeyRound, BarChart3, Truck, Clock } from 'lucide-react';

// O que o ESCOPO (seção 3.2) deixou para depois. Fica em um bloco próprio, marcado como "em breve",
// para a página não anunciar como recurso do plano que a pessoa contrata hoje.
const COMING_SOON = [
  { Icon: Truck, title: 'Cardápio online com entrega e retirada', text: 'Pedido pelo seu próprio cardápio na internet, com link de acompanhamento para o cliente. Entra no plano Pro.' },
  { Icon: PackageCheck, title: 'Estoque, fornecedores e compras', text: 'Inventário, cadastro de fornecedores, pedidos de compra, recebimentos e devoluções. Entra no plano Pro.' },
  { Icon: ShoppingBag, title: 'Pedidos do iFood no mesmo painel', text: 'Em validação com o iFood. Nenhuma data prometida: avisamos quando estiver liberado.' },
];

// Os oito modelos e em que plano cada um entra. Nomes e descrições resumidos de
// `frontend/src/lib/menu-templates.ts` no repositório do sistema: não inventar modelo nem plano.
const MENU_TEMPLATES = [
  { name: 'Cinema', plan: 'Básico', text: 'Preto e cobre, destaques em vídeo e fileiras de pôsteres por categoria.' },
  { name: 'Imersivo', plan: 'Básico', text: 'Fotos e vídeos em destaque, com feed vertical e o catálogo completo.' },
  { name: 'Editorial', plan: 'Básico', text: 'Duas colunas, fundo creme, títulos serifados e vídeo dos pratos.' },
  { name: 'Vitrine', plan: 'Básico', text: 'Marfim e verde-oliva, com carrossel em vídeo e catálogo completo.' },
  { name: 'Crush', plan: 'Essencial', text: 'Cartas sobrepostas em preto fosco, exploradas por gestos.' },
  { name: 'Passarela', plan: 'Essencial', text: 'Branco, preto e vermelho, com busca e grade de fotos e vídeos.' },
  { name: 'Conversas & Status', plan: 'Essencial', text: 'Categorias como conversas e produtos em mensagens, com destaques nos status.' },
  { name: 'Reels', plan: 'Essencial', text: 'Vídeos em tela cheia: curtir o prato, ou tocar duas vezes, põe ele no carrinho.' },
];

const faqs = [
  { q: 'O cliente precisa instalar um aplicativo?', a: 'Não. O cardápio abre no navegador do celular quando ele lê o QR Code da mesa ou aproxima o celular da etiqueta NFC.' },
  { q: 'Como funciona o modelo em vídeos?', a: 'É o modelo Reels. Os pratos passam como vídeos e, ao curtir um deles (no botão ou com dois toques na tela), o prato entra no carrinho. Esse modelo está nos planos Essencial e Pro.' },
  { q: 'O cliente pode errar o preço ou mudar o valor?', a: 'Não. O preço do pedido é calculado no servidor, a partir do cardápio cadastrado. O celular do cliente só diz quais itens ele quer.' },
  { q: 'Minha equipe precisa de senha para usar?', a: 'O dono e o gerente entram com e-mail e senha. Garçons e equipe entram com um PIN, sem senha, e veem apenas a fila de atendimento.' },
  { q: 'O sistema processa o pagamento da mesa?', a: 'Não. O cliente pode pedir a conta pelo cardápio, e o pagamento é recebido e registrado pela equipe, como já é feito hoje.' },
  { q: 'Consigo ver como foi o movimento?', a: 'Sim. O painel tem relatórios por período ou por turno, e você baixa os dados em CSV para abrir no Excel.' },
];

export default function HomePage() {
  return (
    <LandingThemeProvider>
      <Navbar />
      <main className="flex-1 relative">

        {/* 1. Abertura: o produto aparece aqui, não só na sexta seção */}
        <section className="relative overflow-hidden border-b border-outline bg-cream py-12 sm:py-16 lg:py-20">
          <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-12 px-5 sm:px-6 lg:grid-cols-[1.02fr_.98fr] lg:px-8">
            <div className="relative z-10 max-w-2xl">
              <div className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-sm font-bold text-action shadow-sm" role="img" aria-label="Cardápio digital, pedidos na mesa e atendimento do salão">
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <RotatingText texts={['Cardápio digital', 'Pedidos na mesa', 'Atendimento do salão']} effect="slide" direction="up" rotationInterval={2600} splitBy="words" splitLevelClassName="overflow-hidden" mainClassName="text-action" aria-hidden="true" />
              </div>
              <h1 className="max-w-[760px] text-4xl font-black leading-[1.04] tracking-tight text-ink sm:text-6xl lg:text-7xl">O cliente pede do celular. O pedido chega <span className="rounded-sm bg-peach px-1 text-action">na hora</span>.</h1>
              <p className="mt-6 max-w-[610px] text-lg font-medium leading-relaxed text-muted sm:text-xl">Ele lê o QR Code da mesa, escolhe os pratos e envia. O pedido aparece no painel, no celular do garçom e na TV, junto com as chamadas de garçom e os pedidos de conta.</p>
              <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link href={signupUrl()} className="inline-flex min-h-12 w-full items-center justify-center gap-3 whitespace-nowrap rounded-full bg-action px-7 py-3.5 text-base font-extrabold text-ink shadow-card transition-all sm:w-auto"><Sparkles className="h-5 w-5 shrink-0" /><span>Criar meu cardápio</span><ArrowRight className="h-5 w-5 shrink-0" /></Link>
                <Link href="#como-funciona" className="hero-secondary inline-flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-outline bg-white px-6 py-3 text-base font-bold text-muted transition-all hover:bg-peach sm:w-auto"><Smartphone className="h-5 w-5 shrink-0 text-action" /><span>Veja como funciona</span></Link>
              </div>
              <p className="mt-5 text-sm font-semibold text-muted">A partir de R$ 59 por mês. Sem taxa por pedido e sem comissão sobre a sua venda.</p>
            </div>

            {/* Celular do cliente na mesa, com o cartão do pedido chegando para a equipe */}
            <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[520px]">
              <Image src={LANDING_ICONS.dishPlate.src} alt="" width={200} height={200} aria-hidden="true" className="pointer-events-none absolute -left-6 -top-6 z-0 w-20 -rotate-12 object-contain opacity-70 drop-shadow-sm animate-float-slow sm:left-2 sm:top-0 sm:w-24" />
              <Image src={LANDING_ICONS.drink.src} alt="" width={128} height={128} aria-hidden="true" className="pointer-events-none absolute -right-3 top-0 z-0 w-20 rotate-12 object-contain opacity-80 drop-shadow-sm animate-float-slow-delayed sm:w-24" />
              <div className="relative z-10 mx-auto w-[262px] rounded-[2.4rem] border-[6px] border-ink bg-ink shadow-card sm:ml-auto sm:mr-0 sm:w-[290px]">
                <div className="overflow-hidden rounded-[1.9rem] bg-cream">
                  <div className="flex items-center justify-between border-b border-outline bg-white px-3.5 py-2.5">
                    <span className="text-xs font-black text-ink">Mesa 04</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-peach px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-action">Modelo Reels</span>
                  </div>
                  <div className="relative h-[244px] w-full sm:h-[268px]">
                    <Image src="/images/landing/burger-real.jpg" alt="Prato do cardápio digital apresentado em vídeo, com o botão de curtir" fill sizes="290px" priority className="object-cover" />
                    <span className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm"><Heart className="h-5 w-5 text-action" aria-hidden="true" /></span>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3.5 pb-3 pt-10">
                      <p className="text-base font-black leading-tight text-white">Burger da casa</p>
                      <p className="mt-0.5 text-xs font-semibold text-white/85">Curta o prato para colocar no carrinho</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-outline bg-white px-3.5 py-3">
                    <span className="text-xs font-bold text-muted">Minha mesa</span>
                    <span className="rounded-full bg-action px-3 py-1 text-xs font-black text-ink">2 itens</span>
                  </div>
                </div>
              </div>
              <div className="relative z-20 mt-5 w-full rounded-2xl border border-outline bg-white p-3.5 shadow-card sm:absolute sm:bottom-12 sm:left-0 sm:mt-0 sm:w-[196px]">
                <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-action"><span className="h-1.5 w-1.5 rounded-full bg-action" aria-hidden="true" />Painel da equipe</p>
                <p className="mt-1.5 text-sm font-black leading-tight text-ink">Mesa 04 enviou um pedido</p>
                <p className="mt-1 text-xs font-semibold text-muted">1 Burger da casa · 1 refrigerante</p>
              </div>
            </div>
          </div>
        </section>

        {/* Faixa: quatro frases concretas, sem efeito competindo com o conteúdo */}
        <div className="border-b border-outline bg-peach">
          <ul className="mx-auto grid max-w-[1120px] grid-cols-1 gap-x-8 gap-y-3 px-5 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              { Icon: QrCode, text: 'Abre pelo QR Code, sem aplicativo' },
              { Icon: Utensils, text: '8 modelos de cardápio, um deles em vídeos' },
              { Icon: Tv, text: 'Pedido em tempo real no painel, no garçom e na TV' },
              { Icon: Clock, text: 'Cancele quando quiser, pelo próprio painel' },
            ].map(({ Icon, text }) => (
              <li key={text} className="flex items-start gap-2.5 text-sm font-bold leading-snug text-ink"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-action" aria-hidden="true" /><span>{text}</span></li>
            ))}
          </ul>
        </div>

        {/* 2. Como funciona */}
        <section id="como-funciona" className="py-16 sm:py-24">
          <div className="mx-auto max-w-[1120px] px-5 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-3xl">
              <span className="mb-3 inline-block rounded-full bg-orange-100 px-3 py-1 text-sm font-bold uppercase tracking-wider text-action">Como funciona</span>
              <h2 className="text-3xl font-black tracking-tight text-ink sm:text-5xl">Do QR Code da mesa até a cozinha</h2>
            </div>
            <div className="grid grid-cols-1 gap-0 border-b border-t border-orange-200 md:grid-cols-3">
              {[
                { Icon: QrCode, title: 'O cliente lê o QR Code da mesa', text: 'Aponta a câmera ou aproxima o celular da etiqueta NFC. O cardápio abre no navegador, sem baixar nada e sem criar conta.' },
                { Icon: Heart, title: 'Escolhe e monta a mesa dele', text: 'No modelo em vídeos, curtir um prato já põe ele no carrinho. Nos outros modelos ele escolhe pela lista, muda a quantidade e escreve observações como "sem cebola".' },
                { Icon: ClipboardList, title: 'O pedido chega em tempo real', text: 'Aparece no painel do restaurante, no celular do garçom e na TV. A equipe assume, prepara e marca como entregue.' },
              ].map(({ Icon, title, text }, index) => (
                <article key={title} className="relative border-orange-200 py-7 md:px-7 md:py-8 md:first:pl-0 md:last:pr-0 md:[&:not(:last-child)]:border-r">
                  <div className="mb-5 flex items-center gap-3 text-action"><span className="font-serif text-4xl font-black">0{index + 1}</span><Icon className="h-5 w-5" aria-hidden="true" /></div>
                  <h3 className="text-lg font-black text-ink">{title}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Cardápio da mesa */}
        <section className="border-y border-outline bg-white py-16 sm:py-24">
          <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-start gap-10 px-5 pb-12 sm:px-6 lg:grid-cols-[1fr_.9fr] lg:gap-16 lg:px-8">
            <div>
              <span className="mb-3 inline-block rounded-full bg-cream px-3 py-1 text-sm font-bold uppercase tracking-wider text-muted">Cardápio da mesa</span>
              <h2 className="text-3xl font-black tracking-tight text-ink sm:text-5xl">8 modelos de cardápio para escolher a cara do seu restaurante</h2>
              <p className="mt-4 max-w-xl leading-relaxed text-muted">O mesmo cardápio aparece de oito jeitos diferentes, e você troca quando quiser no painel. No <strong className="text-ink">Básico</strong> entram Cinema, Imersivo, Editorial e Vitrine. No <strong className="text-ink">Essencial</strong> entram também Crush, Passarela, Conversas &amp; Status e Reels.</p>
              <p className="mt-4 max-w-xl leading-relaxed text-muted"><strong className="text-ink">Reels é o modelo em vídeos:</strong> os pratos passam um atrás do outro como num feed, e curtir o prato já coloca ele no carrinho. É a forma mais rápida de o cliente montar o pedido sem ler lista nenhuma.</p>
              <p className="mt-4 max-w-xl leading-relaxed text-muted">Cada prato leva foto, vídeo, descrição e a marcação de disponibilidade: o que acabou some do cardápio na hora, e o cliente não pede o que a cozinha não tem.</p>
            </div>
            <div className="border-l-2 border-action pl-6 sm:pl-8">
              <h3 className="mb-5 text-xl font-black text-ink">O que o cliente faz pelo celular</h3>
              <ul className="space-y-4">{['Monta o carrinho, muda quantidades e escreve observações.', 'Chama o garçom sem levantar a mão.', 'Pede a conta quando quiser encerrar.'].map(text => <li key={text} className="flex items-start gap-3 text-muted"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-action" /><span>{text}</span></li>)}</ul>
              <div className="mt-8 flex items-start gap-3 border-t border-outline pt-5 text-muted"><ShoppingBag className="mt-0.5 h-5 w-5 shrink-0 text-action" /><p><strong className="text-ink">O preço é calculado no servidor.</strong> O celular do cliente só informa quais itens ele quer; o valor sai do cardápio que você cadastrou, e o pedido fica amarrado à visita daquela mesa.</p></div>
            </div>
          </div>
          <div className="mx-auto max-w-[1120px] px-5 sm:px-6 lg:px-8">
            <div className="border-t border-orange-200 pt-9">
              <h3 className="mb-6 text-xl font-black text-ink">Os oito modelos</h3>
              <div className="grid grid-cols-1 gap-x-7 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
                {MENU_TEMPLATES.map(({ name, plan, text }) => (
                  <article key={name} className="border-l-2 border-orange-200 pl-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-black text-ink">{name}</h4>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${plan === 'Básico' ? 'bg-cream text-muted' : 'bg-peach text-action'}`}>{plan}</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
                  </article>
                ))}
              </div>
              <p className="mt-7 text-sm text-muted">Quem assina o Essencial ou o Pro usa os oito. No Básico entram os quatro primeiros.</p>
            </div>
          </div>
        </section>

        {/* 4. Atendimento do salão */}
        <section id="atendimento" className="py-16 sm:py-24">
          <div className="mx-auto max-w-[1120px] px-5 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
              <div>
                <span className="mb-3 inline-block rounded-full bg-orange-100 px-3 py-1 text-sm font-bold uppercase tracking-wider text-action">Atendimento do salão</span>
                <h2 className="text-3xl font-black tracking-tight text-ink sm:text-5xl">A equipe vê o que precisa de atenção, na ordem em que chegou</h2>
                <p className="mt-4 leading-relaxed text-muted">Pedido, chamada de garçom e pedido de conta entram na mesma fila, com o número da mesa e a hora. Quem assume o atendimento marca para os outros, e ninguém atende a mesma mesa duas vezes.</p>
                <p className="mt-3 leading-relaxed text-muted">O garçom usa o celular dele e entra com um <strong className="text-ink">PIN</strong>, sem senha e sem e-mail. Ele vê a fila do salão e mais nada: cardápio, preços e relatórios ficam com o dono e o gerente.</p>
                <p className="mt-3 leading-relaxed text-muted">Na TV do salão ou da cozinha, a mesma fila aparece em letra grande, atualizando sozinha.</p>
              </div>
              <div className="border-y-2 border-ink bg-peach/70 px-6 py-5 sm:px-9 sm:py-7">
                <div className="mb-4 flex items-center gap-3"><Tv className="h-6 w-6 text-action" /><h3 className="text-xl font-black text-ink">O que entra na fila</h3></div>
                <ol className="divide-y divide-orange-200">{[
                  { label: 'Pedido da mesa', hint: 'Itens, quantidades e observações' },
                  { label: 'Chamada de garçom', hint: 'A mesa pediu atendimento' },
                  { label: 'Pedido de conta', hint: 'A mesa quer fechar' },
                ].map(({ label, hint }, index) => (
                  <li key={label} className="flex items-center gap-4 py-3"><span className="font-serif text-2xl font-black text-action">0{index + 1}</span><span><span className="block font-bold text-ink">{label}</span><span className="text-sm text-muted">{hint}</span></span></li>
                ))}</ol>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Painel do restaurante */}
        <section className="border-y border-outline bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[1120px] px-5 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-3xl">
              <span className="mb-3 inline-block rounded-full bg-cream px-3 py-1 text-sm font-bold uppercase tracking-wider text-muted">Painel do restaurante</span>
              <h2 className="text-3xl font-black tracking-tight text-ink sm:text-5xl">Você mexe no cardápio sem depender de ninguém</h2>
              <p className="mt-4 leading-relaxed text-muted">Tudo o que o cliente e a equipe veem sai do seu painel, e muda na hora para quem já está com o cardápio aberto.</p>
            </div>
            <div className="grid grid-cols-1 gap-7 border-t border-orange-200 pt-9 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { Icon: Utensils, title: 'Cardápio', text: 'Categorias, pratos, fotos, vídeos, preços e o que está disponível hoje.' },
                { Icon: QrCode, title: 'Mesas e QR Codes', text: 'Cria as mesas e imprime o QR Code de cada uma, pronto para colar ou pôr no display.' },
                { Icon: Users, title: 'Equipe e permissões', text: 'Dono, gerente e equipe, cada um com o que pode ver. O PIN do garçom é gerado aqui.' },
                { Icon: BarChart3, title: 'Relatórios', text: 'Movimento por período ou por turno, com download em CSV para abrir no Excel.' },
              ].map(({ Icon, title, text }) => (
                <article key={title} className="flex flex-col gap-2.5">
                  <Icon className="h-6 w-6 text-action" aria-hidden="true" />
                  <h3 className="text-base font-black text-ink">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted">{text}</p>
                </article>
              ))}
            </div>
            <div className="mt-12 flex items-start gap-3 rounded-2xl border border-outline bg-cream p-5 text-muted sm:p-6"><KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-action" aria-hidden="true" /><p><strong className="text-ink">Cada restaurante vê só o que é dele.</strong> Os dados são separados por restaurante, e quem entra com PIN não alcança o painel. Você cancela a assinatura pelo próprio painel, quando quiser.</p></div>
          </div>
        </section>

        {/* 6. Em breve: o que o ESCOPO 3.2 deixou para depois, dito como tal */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-[1120px] px-5 sm:px-6 lg:px-8">
            <div className="mb-9 max-w-3xl">
              <span className="mb-3 inline-block rounded-full border border-orange-200 bg-cream px-3 py-1 text-sm font-bold uppercase tracking-wider text-action">Em breve</span>
              <h2 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">O que ainda não está no ar</h2>
              <p className="mt-4 leading-relaxed text-muted">Preferimos dizer o que falta a vender o que não existe. Estes recursos estão em construção e <strong className="text-ink">não entram no Básico nem no Essencial de hoje</strong>.</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {COMING_SOON.map(({ Icon, title, text }) => (
                <article key={title} className="rounded-2xl border border-dashed border-orange-200 bg-cream/60 p-6">
                  <div className="mb-3 flex items-center gap-2.5"><Icon className="h-5 w-5 shrink-0 text-action" aria-hidden="true" /><span className="rounded-full bg-peach px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-action">Em breve</span></div>
                  <h3 className="text-base font-black text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Prévia do sistema e demonstração */}
        <section id="sistema" className="border-y border-outline bg-cream py-16 sm:py-24">
          <div className="mx-auto max-w-[1120px] px-5 sm:px-6 lg:px-8">
            <div className="mx-auto mb-10 max-w-3xl text-center">
              <span className="mb-3 inline-block rounded-full bg-white px-3 py-1 text-sm font-bold uppercase tracking-wider text-action">Prévia do sistema</span>
              <h2 className="text-3xl font-black tracking-tight text-ink sm:text-5xl">Veja as telas antes de assinar</h2>
              <p className="mt-4 leading-relaxed text-muted">O cardápio que o cliente abre na mesa e a fila que a sua equipe acompanha, lado a lado.</p>
            </div>
            <ProductPreview />
            <div className="mt-12 border-t border-orange-200 pt-10">
              <div className="mx-auto mb-6 max-w-3xl text-center">
                <span className="mb-2 inline-block text-sm font-bold uppercase tracking-wider text-action">Demonstração interativa</span>
                <p className="text-muted">Avance pelas etapas para ver um pedido sair da mesa e passar pela equipe.</p>
              </div>
              <LiveDemoSimulator compactHeader />
            </div>
          </div>
        </section>

        {/* 8. Planos */}
        <section id="planos" className="mx-auto max-w-[1120px] px-5 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <span className="mb-3 inline-block rounded-full bg-orange-100 px-3 py-1 text-sm font-bold uppercase tracking-wider text-action">Planos</span>
            <h2 className="text-3xl font-black tracking-tight text-ink sm:text-5xl">Escolha o plano para o momento do seu restaurante</h2>
            <p className="mt-4 leading-relaxed text-muted">Mensal, sem fidelidade e sem taxa por pedido. Você cancela pelo painel quando quiser.</p>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {[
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
                ],
                action: 'Continuar com o Básico',
              },
              {
                id: 'essential',
                name: 'Essencial',
                price: 'R$ 79',
                description: 'Para oferecer mais opções de cardápio e acompanhar o atendimento da equipe.',
                features: [
                  'Tudo do Básico',
                  'Modelos Crush, Passarela, Conversas & Status e Reels',
                  'Chamadas de garçom e solicitações de conta',
                  'Fila de atendimento no celular da equipe e na TV',
                  'Relatórios por período ou turno',
                  'Exportação de relatórios em CSV',
                ],
                action: 'Continuar com o Essencial',
                featured: true,
              },
              {
                id: 'pro',
                name: 'Pro',
                price: 'R$ 149',
                description: 'Para vender também pelo seu próprio delivery e conectar tudo à gestão.',
                features: [
                  'Tudo do Essencial',
                  'Cardápio online próprio, com entrega e retirada',
                  'Pedidos do delivery no painel, com acompanhamento para o cliente',
                  'Controle de estoque e inventários',
                  'Cadastro e acompanhamento de fornecedores',
                  'Pedidos de compra, recebimentos e devoluções',
                ],
                action: '',
                comingSoon: true,
              },
            ].map((plan) => {
              const cardContent = <>
                <div>
                  <h3 className="text-xl font-black text-ink">{plan.name}</h3>
                  <p className="mt-2 min-h-10 text-sm text-muted">{plan.description}</p>
                  <p className="mb-6 mt-5"><span className="text-4xl font-black text-ink">{plan.price}</span><span className="text-sm text-muted">/mês</span></p>
                  <ul className="space-y-3 border-t border-outline pt-6 text-sm text-muted">
                    {plan.features.map((feature) => <li key={feature} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-action" /><span>{feature}</span></li>)}
                  </ul>
                </div>
                <div className="mt-auto pt-8">
                  {plan.comingSoon ? <ProWaitlist /> : <Link href={planSignupUrl(plan.id as PlanId)} className={`block w-full rounded-xl py-3.5 text-center text-sm font-bold transition-colors ${plan.featured ? 'bg-action text-ink' : 'border border-outline bg-cream text-muted hover:bg-peach'}`}>
                    {plan.action}
                  </Link>}
                </div>
              </>;

              const cardClass = `flex h-full w-full flex-col rounded-3xl border p-7 sm:p-8 ${plan.featured ? 'border-2 border-brand-500' : 'border-outline'}`;
              return (
                <PixelCard key={plan.name} className={`h-full w-full ${plan.featured ? 'bg-peach' : 'bg-white'}`} style={{ width: '100%', height: '100%' }} theme="light" trigger="hover" origin="pointer" intro colors={['#ffedd5', '#fdba74', '#f97316']} glowColor="#f97316" opacity={0.32} speed={79} revealDuration={800} spotlight={0.16} glow={0.4} fade={0.55} gap={7} pixelSize={4} radius={24}>
                  <article className={cardClass}>{cardContent}</article>
                </PixelCard>
              );
            })}
          </div>
        </section>

        {/* 9. Programa de parceiros */}
        <section className="border-y border-outline bg-white py-14 sm:py-20">
          <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-8 px-5 sm:px-6 lg:grid-cols-[1.1fr_.9fr] lg:px-8">
            <div>
              <span className="mb-3 inline-block rounded-full bg-cream px-3 py-1 text-sm font-bold uppercase tracking-wider text-muted">Programa de parceiros</span>
              <h2 className="text-2xl font-black tracking-tight text-ink sm:text-4xl">Indique restaurantes e receba todo mês</h2>
              <p className="mt-4 max-w-xl leading-relaxed text-muted">Você recebe um link de indicação e acompanha, no portal do parceiro, quantos restaurantes se cadastraram por ele e quanto você já ganhou. A comissão é de <strong className="text-ink">20% do valor recebido</strong> de cada mensalidade, enquanto o restaurante continuar pagando.</p>
              <p className="mt-3 max-w-xl leading-relaxed text-muted">O fechamento é mensal: o que entrou em um mês é pago em um único Pix no dia 10 do mês seguinte. Pode ser pessoa física, com CPF, ou empresa, com CNPJ.</p>
            </div>
            <div className="lg:justify-self-end">
              <Link href="/parceiros" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-action px-6 py-3 font-bold text-ink shadow-card">Conheça o programa<ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>

        {/* 10. Perguntas frequentes */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">Perguntas frequentes</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {faqs.map(({ q, a }) => (
                <div key={q} className="rounded-2xl border border-outline bg-white p-6">
                  <h3 className="flex items-center gap-2 text-base font-bold text-ink"><HelpCircle className="h-5 w-5 shrink-0 text-action" /><span>{q}</span></h3>
                  <p className="mt-2 pl-7 text-sm leading-relaxed text-muted">{a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 11. Encerramento */}
        <section className="relative overflow-hidden bg-peach py-16 text-center text-ink sm:py-20"><div className="pointer-events-none absolute -bottom-6 left-8 hidden select-none animate-float-slow lg:block" style={{ '--scenery-rot': '-10deg' } as React.CSSProperties} aria-hidden="true"><div className="relative h-24 w-24 filter drop-shadow-xl"><Image src={LANDING_ICONS.chef.src} alt="" width={96} height={96} className="object-contain" /></div></div><div className="pointer-events-none absolute -top-4 right-10 hidden select-none animate-float-slow-delayed lg:block" style={{ '--scenery-rot': '12deg' } as React.CSSProperties} aria-hidden="true"><div className="relative h-24 w-24 filter drop-shadow-xl"><Image src={LANDING_ICONS.menu.src} alt="" width={96} height={96} className="object-contain" /></div></div><div className="relative z-10 mx-auto max-w-4xl space-y-6 px-5 sm:px-6 lg:px-8"><h2 className="text-3xl font-black tracking-tight text-ink sm:text-5xl">Coloque o cardápio no celular das suas mesas</h2><p className="mx-auto max-w-2xl text-lg text-muted">Você cria o cardápio, imprime os QR Codes das mesas e começa a receber pedido pelo celular do cliente. A partir de R$ 59 por mês.</p><div className="pt-2"><Link href={signupUrl()} className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-black text-muted shadow-card transition-all hover:bg-cream"><Sparkles className="h-5 w-5 text-action" /><span>Criar conta e escolher plano</span><ArrowRight className="h-5 w-5" /></Link></div></div></section>
      </main>
      <Footer />
    </LandingThemeProvider>
  );
}
