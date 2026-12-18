'use client';
import { useEffect, useState } from 'react';
import AttentionQueue from '@/components/platform-admin/AttentionQueue';
import RevenueMetrics from '@/components/platform-admin/RevenueMetrics';
import { loadOverviewPanel, type OverviewPanel } from '@/lib/platform-admin-overview';
const money=(value:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value/100);
// F3-T32: os três blocos aparecem juntos (ver src/lib/platform-admin-overview.ts).
export default function AdminOverview(){
 const [panel,setPanel]=useState<OverviewPanel|null>(null);
 useEffect(()=>{let live=true;void loadOverviewPanel().then(result=>{if(live)setPanel(result)});return()=>{live=false}},[]);
 const head=<div><h1 className="text-3xl font-black">Visão geral</h1><p className="text-muted">Acompanhe a operação da plataforma.</p></div>;
 if(!panel)return <section className="space-y-5" aria-busy="true">{head}<p role="status">Carregando o painel…</p></section>;
 const {data,error,queue,queueError,metrics,metricsError}=panel;
 return <section className="space-y-5">{head}<section aria-labelledby="attention-title" className="space-y-3"><h2 id="attention-title" className="text-xl font-black">Precisa de atenção</h2>{queueError&&<p role="alert" className="text-red-700">{queueError}</p>}{queue&&<AttentionQueue data={queue}/>}</section><section aria-labelledby="revenue-title" className="space-y-3"><h2 id="revenue-title" className="text-xl font-black">Receita e contas</h2>{metricsError&&<p role="alert" className="text-red-700">{metricsError}</p>}{metrics&&<RevenueMetrics data={metrics}/>}</section><h2 className="text-xl font-black">Plataforma</h2>{error&&<p role="alert" className="text-red-700">{error}</p>}{data&&<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[['Restaurantes',String(data.restaurants)],['Afiliados',String(data.affiliates)],['Chamados e contatos',String(data.tickets)],['Comissões registradas',money(data.commissionsCents)],['Repasses pagos (antes dos descontos)',money(data.payoutsCents)]].map(([label,value])=><article key={label} className="rounded-2xl border border-outline bg-white p-5"><h2 className="text-sm font-bold text-muted">{label}</h2><p className="mt-2 text-3xl font-black">{value}</p></article>)}</div>}</section>;
}
