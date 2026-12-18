'use client';
import { useCallback, useEffect, useState } from 'react';
import PayoutTable,{type PayoutRow} from '@/components/platform-admin/PayoutTable';
import PayoutDueTable,{type PayoutDueRow} from '@/components/platform-admin/PayoutDueTable';
import { PERIOD_OPTIONS, listQuery } from '@/lib/platform-admin-lists';

// F3-T32 (pedido do João em 01/12/2026): filtro por situação e período, sem a tela piscar.
const field='mt-1 block min-h-11 w-full rounded-xl border border-outline bg-white px-3';

// F3-T31 parte 2: 'transfer' cria o Pix no Asaas com a chave do cadastro; 'paid' continua sendo
// o registro de um Pix feito por fora.
type Target={id:string;action:'paid'|'cancel'|'transfer'|'transfer-check'|'invoice'};
export default function AdminPayouts(){
 const [items,setItems]=useState<PayoutRow[]>([]);
 const [dueItems,setDueItems]=useState<PayoutDueRow[]>([]);
 const [cursor,setCursor]=useState(''),[nextCursor,setNextCursor]=useState<string|null>(null);
 const [dueCursor,setDueCursor]=useState(''),[nextDueCursor,setNextDueCursor]=useState<string|null>(null);
 const [target,setTarget]=useState<Target|null>(null),[reference,setReference]=useState(''),[link,setLink]=useState(''),[reason,setReason]=useState('');
 const [status,setStatus]=useState(''),[period,setPeriod]=useState(''),[loaded,setLoaded]=useState(false);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const load=useCallback(async()=>{
  setLoading(true);setError('');
  try{
   const payoutsUrl=listQuery('payouts',{status,period,cursor});
   const dueParams=new URLSearchParams({limit:'20',...(dueCursor?{cursor:dueCursor}:{})});
   const [response,dueResponse]=await Promise.all([fetch(payoutsUrl,{cache:'no-store'}),fetch(`/api/platform-admin/payouts/due?${dueParams}`,{cache:'no-store'})]);
   if(!response.ok||!dueResponse.ok)throw Error();
   const data=await response.json() as {items:PayoutRow[];nextCursor:string|null};
   const dueData=await dueResponse.json() as {items:PayoutDueRow[];nextCursor:string|null};
   setItems(data.items);setNextCursor(data.nextCursor);
   setDueItems(dueData.items);setNextDueCursor(dueData.nextCursor);setLoaded(true);
  }catch{setError('Não foi possível carregar os repasses.')}finally{setLoading(false)}
 },[cursor,dueCursor,status,period]);
 useEffect(()=>{void load()},[load]);
 async function save(event:React.FormEvent){
  event.preventDefault();if(!target)return;
  setBusy(true);setError('');
  try{
   const response=await fetch(`/api/platform-admin/payouts/${encodeURIComponent(target.id)}/${target.action}`,{
    method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(target.action==='paid'?{reference,reason}:target.action==='invoice'?{number:reference,link,reason}:{reason}),
   });
   const data=await response.json();if(!response.ok)throw Error(data.error||(target.action==='transfer'?'Pix não enviado.':target.action==='transfer-check'?'Não deu para conferir agora.':'Registro não concluído.'));
   setTarget(null);setReference('');setLink('');setReason('');await load();
  }catch(e){setError(e instanceof Error?e.message:'Registro não concluído.')}finally{setBusy(false)}
 }
 const open=(id:string,action:Target['action'])=>{setReference('');setLink('');setReason('');setTarget({id,action})};
 const title=target?.action==='invoice'?'Registrar nota do afiliado':target?.action==='cancel'?'Cancelar reserva':target?.action==='transfer'?'Enviar Pix pelo Asaas':target?.action==='transfer-check'?'Conferir no Asaas':'Registrar Pix realizado';
 return <section className="space-y-5">
  <div><h1 className="text-3xl font-black">Repasses</h1><p className="text-muted">Envie o Pix dos valores aprovados, já com os descontos. Afiliado com CNPJ precisa mandar a nota antes.</p></div>
  {error&&<p role="alert" className="text-red-700">{error}</p>}
  <div className="space-y-3"><h2 className="text-xl font-black">Valores liberados para conferência</h2><p className="text-sm text-muted">Confira a indicação e faça o Pix no prazo. O fechamento de cada mês libera no dia 10 do mês seguinte; esta lista não envia dinheiro.</p>{!loaded&&loading?<p>Carregando valores liberados…</p>:<div aria-busy={loading} className={loading?'opacity-60 transition-opacity':'transition-opacity'}><PayoutDueTable items={dueItems}/></div>}<div className="flex gap-3"><button type="button" disabled={!dueCursor} onClick={()=>setDueCursor('')} className="min-h-11 rounded-full border border-outline px-4 disabled:opacity-50">Início</button><button type="button" disabled={!nextDueCursor} onClick={()=>setDueCursor(nextDueCursor||'')} className="min-h-11 rounded-full border border-outline px-4 disabled:opacity-50">Próxima página</button></div></div>
  <h2 className="text-xl font-black">Repasses aprovados e pagos</h2>
  <div className="grid items-end gap-3 rounded-2xl border border-outline bg-white p-4 sm:grid-cols-3"><label className="block text-sm font-bold">Aprovado em<select value={period} onChange={e=>{setPeriod(e.target.value);setCursor('')}} className={field}>{PERIOD_OPTIONS.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label className="block text-sm font-bold">Situação<select value={status} onChange={e=>{setStatus(e.target.value);setCursor('')}} className={field}><option value="">Todas</option><option value="approved">Aprovado, falta o Pix</option><option value="paid">Pago</option><option value="canceled">Cancelado</option></select></label><p role="status" aria-live="polite" className="text-sm text-muted">{loading?'Atualizando…':''}{(status||period)&&!loading&&<button type="button" onClick={()=>{setStatus('');setPeriod('');setCursor('')}} className="font-bold text-action underline">Limpar filtros</button>}</p></div>
  {!loaded&&loading?<p>Carregando repasses…</p>:<div aria-busy={loading} className={loading?'opacity-60 transition-opacity':'transition-opacity'}><PayoutTable items={items} onSelect={id=>open(id,'paid')} onCancel={id=>open(id,'cancel')} onTransfer={id=>open(id,'transfer')} onCheck={id=>open(id,'transfer-check')} onInvoice={id=>open(id,'invoice')}/></div>}
  <div className="flex gap-3"><button type="button" disabled={!cursor} onClick={()=>setCursor('')} className="min-h-11 rounded-full border border-outline px-4 disabled:opacity-50">Início</button><button type="button" disabled={!nextCursor} onClick={()=>setCursor(nextCursor||'')} className="min-h-11 rounded-full border border-outline px-4 disabled:opacity-50">Próxima página</button></div>
  {target&&<div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"><form onSubmit={save} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 text-ink">
   <h2 className="text-xl font-black">{title}</h2>
   <p className="text-sm text-muted">{target.action==='invoice'?"Confira se a nota foi emitida contra a ABAKTE'S, no valor do repasse. Depois de registrar, o Pix é liberado.":target.action==='paid'?'Confirme no banco que o Pix foi concluído. Este registro não envia dinheiro.':target.action==='transfer'?'O Pix é criado no Asaas com o valor já descontado e a chave que o afiliado cadastrou. Você ainda precisa aprovar o saque no aplicativo do Asaas; aqui o repasse vira pago sozinho quando o Asaas confirmar.':target.action==='transfer-check'?'Procura no Asaas o saque deste repasse e resolve a linha pelo que encontrar lá. Se o pedido não virou saque nenhum, libera uma nova tentativa. Nada é enviado agora.':'Cancelar libera o valor reservado para nova análise. Um Pix já realizado não pode ser cancelado aqui.'}</p>
   {target.action==='paid'&&<label className="block text-sm font-bold">Referência do comprovante<input required maxLength={160} value={reference} onChange={e=>setReference(e.target.value)} className="mt-1 block min-h-11 w-full rounded-xl border border-outline p-3"/></label>}
   {target.action==='invoice'&&<><label className="block text-sm font-bold">Número da nota<input required maxLength={60} value={reference} onChange={e=>setReference(e.target.value)} className="mt-1 block min-h-11 w-full rounded-xl border border-outline p-3"/></label><label className="block text-sm font-bold">Link da nota (se tiver)<input type="url" maxLength={500} placeholder="https://" value={link} onChange={e=>setLink(e.target.value)} className="mt-1 block min-h-11 w-full rounded-xl border border-outline p-3"/></label></>}
   <label className="block text-sm font-bold">Motivo ou observação<textarea required minLength={3} maxLength={500} value={reason} onChange={e=>setReason(e.target.value)} className="mt-1 block w-full rounded-xl border border-outline p-3"/></label>
   <div className="flex justify-end gap-2"><button type="button" onClick={()=>setTarget(null)} className="min-h-11 rounded-full border border-outline px-4">Voltar</button><button disabled={busy} className="min-h-11 rounded-full bg-action px-4 font-bold text-white disabled:opacity-50">{target.action==='invoice'?'Registrar nota':target.action==='paid'?'Marcar como pago':target.action==='transfer'?'Enviar Pix':target.action==='transfer-check'?'Conferir agora':'Cancelar reserva'}</button></div>
  </form></div>}
 </section>;
}
