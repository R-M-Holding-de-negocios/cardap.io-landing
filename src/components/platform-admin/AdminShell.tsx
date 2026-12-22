'use client';
import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Menu agrupado e com a página atual marcada (F3-T32, pedido do João em 01/12/2026).
export const ADMIN_GROUPS:[string,[string,string][]][]=[
 ['Dia a dia',[['/admin','Visão geral'],['/admin/restaurants','Restaurantes'],['/admin/support','Atendimento'],['/admin/customers','Clientes'],['/admin/invites','Convites']]],
 ['Dinheiro',[['/admin/asaas-events','Eventos do Asaas'],['/admin/invoices','Notas'],['/admin/payouts','Repasses'],['/admin/affiliates','Afiliados'],['/admin/tax-tables','Impostos']]],
 ['Sistema',[['/admin/health','Saúde do sistema'],['/admin/errors','Erros'],['/admin/audit','Auditoria']]],
];
/** A página atual: o próprio endereço ou uma página dentro dele (a ficha de um restaurante marca "Restaurantes"). */
export const isCurrent=(pathname:string,href:string)=>href==='/admin'?pathname==='/admin':pathname===href||pathname.startsWith(`${href}/`);

// Número vermelho no menu (17/12/2026): chamados abertos em Atendimento, sem a lista de espera.
const badgeText=(count:number)=>`${count} ${count===1?'chamado aberto':'chamados abertos'}`;
export function AdminNav({pathname,badges={}}:{pathname:string;badges?:Record<string,number>}){
 return <nav aria-label="Administração" className="print:hidden flex gap-4 overflow-x-auto pb-2 lg:flex-col lg:gap-5">{ADMIN_GROUPS.map(([title,links])=><div key={title} className="flex shrink-0 gap-2 lg:flex-col">
  <p className="hidden px-1 text-xs font-black uppercase tracking-wider text-muted lg:block">{title}</p>
  {links.map(([href,label])=>{const current=isCurrent(pathname,href),badge=badges[href]||0;return <Link key={href} href={href} aria-current={current?'page':undefined} className={`flex min-h-11 shrink-0 items-center justify-between gap-2 rounded-xl border px-4 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action ${current?'border-action bg-action text-white':'border-outline bg-white text-muted hover:border-action'}`}>{label}{badge>0&&<span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-black text-white"><span aria-hidden="true">{badge}</span><span className="sr-only">{badgeText(badge)}</span></span>}</Link>;})}
 </div>)}</nav>;
}

export default function AdminShell({email,children}:{email:string;children:ReactNode}){
 const pathname=usePathname()||'/admin';
 const [openTickets,setOpenTickets]=useState(0);
 // Atualiza ao trocar de página: quem encerra um chamado vê o número cair na próxima tela.
 useEffect(()=>{let alive=true;fetch('/api/platform-admin/attention',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(alive&&data?.counts)setOpenTickets(Number(data.counts.open_tickets)||0)}).catch(()=>{});return()=>{alive=false}},[pathname]);
 async function logout(){await fetch('/api/platform-admin/logout',{method:'POST'});window.location.assign('/admin/login');}
 return <div className="presentation-theme utility-theme min-h-screen bg-cream text-ink">
  <header className="print:hidden border-b border-outline bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4"><Link href="/admin" className="text-xl font-black text-action">cardap.io <span className="text-sm font-bold text-muted">Administração</span></Link><div className="flex items-center gap-3 text-sm"><span className="max-w-48 truncate text-muted">{email}</span><button type="button" onClick={logout} className="min-h-11 rounded-full border border-outline px-4 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">Sair</button></div></div></header>
  <div className="mx-auto grid max-w-7xl gap-6 px-5 py-6 lg:grid-cols-[210px_minmax(0,1fr)] print:block"><AdminNav pathname={pathname} badges={{'/admin/support':openTickets}}/><main className="min-w-0">{children}</main></div>
 </div>;
}
