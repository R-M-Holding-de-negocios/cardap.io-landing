'use client';
import { useCallback, useEffect, useState } from 'react';
import ErrorList,{type ErrorRow} from '@/components/platform-admin/ErrorList';
import { PERIOD_OPTIONS, SEARCH_WAIT_MS, listQuery } from '@/lib/platform-admin-lists';
// LANC-T5: o que quebrou no sistema. A Auditoria mostra o que pessoas fizeram.
const field='mt-1 block min-h-11 w-full rounded-xl border border-outline bg-white px-3',page='min-h-11 rounded-full border border-outline px-4 disabled:opacity-50';
export default function AdminErrors(){
 const [items,setItems]=useState<ErrorRow[]>([]),[areas,setAreas]=useState<string[]>([]),[area,setArea]=useState(''),[period,setPeriod]=useState(''),[typed,setTyped]=useState(''),[code,setCode]=useState(''),[cursor,setCursor]=useState(''),[nextCursor,setNextCursor]=useState<string|null>(null),[loading,setLoading]=useState(true),[loaded,setLoaded]=useState(false),[error,setError]=useState('');
 useEffect(()=>{const value=typed.trim();if(value===code)return;const timer=window.setTimeout(()=>{setCode(value);setCursor('')},SEARCH_WAIT_MS);return()=>window.clearTimeout(timer)},[typed,code]);
 const load=useCallback(async()=>{setLoading(true);setError('');try{const response=await fetch(listQuery('errors',{area,period,code,cursor}),{cache:'no-store'});if(!response.ok)throw Error();const data=await response.json();setItems(data.items);setAreas(data.areas);setNextCursor(data.nextCursor);setLoaded(true)}catch{setError('Não foi possível carregar os erros.')}finally{setLoading(false)}},[area,period,code,cursor]);
 useEffect(()=>{void load()},[load]);
 return <section className="space-y-5"><div><h1 className="text-3xl font-black">Erros</h1><p className="text-muted">O que quebrou no sistema, com o código que aparece para o usuário. Fica guardado por 90 dias.</p></div>
  <div className="grid items-end gap-3 rounded-2xl border border-outline bg-white p-4 sm:grid-cols-3"><label className="block text-sm font-bold">Código do erro<input value={typed} onChange={e=>setTyped(e.target.value)} maxLength={20} placeholder="ERR-7K2M9Q" className={field}/></label><label className="block text-sm font-bold">Quando<select value={period} onChange={e=>{setPeriod(e.target.value);setCursor('')}} className={field}>{PERIOD_OPTIONS.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label className="block text-sm font-bold">Parte do sistema<select value={area} onChange={e=>{setArea(e.target.value);setCursor('')}} className={field}><option value="">Todas</option>{areas.map(name=><option key={name} value={name}>{name}</option>)}</select></label></div>
  {error&&<p role="alert" className="text-red-700">{error}</p>}
  {!loaded&&loading?<p>Carregando erros…</p>:loaded&&<div aria-busy={loading} className={loading?'opacity-60 transition-opacity':'transition-opacity'}>{items.length?<ErrorList items={items}/>:<p className="rounded-2xl border border-outline bg-white p-6 text-muted">{area||period||code?'Nenhum erro com esses filtros.':'Nenhum erro registrado.'}</p>}</div>}
  <div className="flex gap-3"><button type="button" disabled={!cursor} onClick={()=>setCursor('')} className={page}>Início</button><button type="button" disabled={!nextCursor} onClick={()=>setCursor(nextCursor||'')} className={page}>Próxima página</button></div></section>;
}
