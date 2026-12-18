'use client';
import Link from 'next/link';
import { deductions, type PayoutTaxes } from '@/lib/payout-taxes';
import { PAYOUT_STATUS_LABELS, dateText, labelOf, monthText } from '@/lib/platform-admin-lists';
export type PayoutRow=PayoutTaxes&{invoiceNumber?:string|null;invoiceUrl?:string|null;id:string;affiliateId:string;email:string;amountCents:number;period:string;status:string;approvedAt:string;paidAt:string|null;canceledAt?:string|null;reference:string|null;transferStatus?:string|null;transferFailReason?:string|null};
const money=(value:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value/100);
const th='p-3 text-xs font-black uppercase tracking-wide',td='p-3 align-top';
// F3-T31 parte 2: enquanto a conta do Asaas exigir aprovação manual de saque, o Pix sai em duas
// etapas. A tela diz em qual delas o repasse está, para ninguém achar que o dinheiro já chegou.
const TRANSFER_NOTES:Record<string,string>={
 requesting:'Enviando o Pix ao Asaas. Recarregue em instantes; se continuar assim, use Conferir no Asaas.',
 pending:'Pix criado no Asaas. Falta aprovar no aplicativo do Asaas; aqui vira pago sozinho quando ele confirmar.',
 conflict:'O Asaas recusou dizendo que já existe um saque igual. Confira no Asaas se o Pix já saiu.',
 failed:'A última tentativa falhou. Dá para enviar de novo.',
 canceled:'A última transferência foi cancelada. Dá para enviar de novo.',
};
const RETRYABLE=new Set(['failed','canceled']);
// 'requesting' e 'conflict' são os estados em que não sabemos se o Pix saiu. Em vez de mexer no
// banco à mão, a conferência procura o saque no Asaas e resolve a linha.
const CHECKABLE=new Set(['requesting','conflict']);
// 03/12, decisão do João ("1a"): com um Pix a caminho, registrar ou cancelar à mão esconde esse
// Pix — foi o que apagou da tela o código do Pix de verdade no teste da homologação. Os dois
// botões voltam quando a transferência termina; a API recusa de todo jeito, porque tela não é trava.
const LIVE=new Set(['requesting','pending','conflict']);
// 03/12: quando o Asaas diz por que recusou, ou por que não deu para saber se o Pix saiu, esse
// texto vale mais do que o nosso texto fixo do estado — era metade do ponto de gravar o motivo.
const noteOf=(item:PayoutRow,transfer:string)=>item.transferFailReason?.trim()||TRANSFER_NOTES[transfer];
// F3-T32: datas da aprovação e do pagamento ou cancelamento (pedido do João em 01/12/2026).
export default function PayoutTable({items,onSelect,onCancel,onTransfer,onCheck,onInvoice}:{items:PayoutRow[];onSelect:(id:string)=>void;onCancel:(id:string)=>void;onTransfer:(id:string)=>void;onCheck:(id:string)=>void;onInvoice?:(id:string)=>void}){
 if(!items.length)return <p className="rounded-2xl border border-outline bg-white p-6 text-muted">Nenhum repasse registrado.</p>;
 return <div className="overflow-x-auto rounded-2xl border border-outline bg-white"><table className="w-full min-w-[860px] text-left text-sm"><thead className="bg-peach"><tr><th className={th}>Afiliado</th><th className={th}>Mês</th><th className={th}>Valor</th><th className={th}>Aprovado em</th><th className={th}>Situação</th><th className={th}>Ação</th></tr></thead><tbody>{items.map(item=>{
  const transfer=item.transferStatus||'',note=noteOf(item,transfer),outdated=item.status==='approved'&&item.netCents===null,ready=!outdated&&!item.awaitingInvoice,canSend=ready&&item.status==='approved'&&(!transfer||RETRYABLE.has(transfer)),canCheck=item.status==='approved'&&CHECKABLE.has(transfer),canSettleByHand=item.status==='approved'&&!LIVE.has(transfer);
  return <tr key={item.id} className="border-t border-outline">
   <td className={td}>{item.email}</td>
   <td className={td}>{monthText(item.period)}</td>
   <td className={`${td} whitespace-nowrap`}><strong>{money(item.amountCents)}</strong>{deductions(item).map(([label,value])=><span key={label} className="block text-xs text-muted">{label}: {money(value)}</span>)}{item.netCents!=null&&<span className="block text-xs font-bold">Pix: {money(item.netCents)}</span>}</td>
   <td className={`${td} whitespace-nowrap`}>{dateText(item.approvedAt)}</td>
   <td className={td}>{labelOf(PAYOUT_STATUS_LABELS,item.status)}{item.status==='paid'&&item.paidAt&&<span className="block text-xs text-muted">em {dateText(item.paidAt)}</span>}{item.status==='canceled'&&item.canceledAt&&<span className="block text-xs text-muted">em {dateText(item.canceledAt)}</span>}{outdated&&<span className="mt-1 block text-xs text-muted">Aprovado antes das regras de desconto. Cancele a reserva e aprove de novo.</span>}{item.status==='approved'&&!!item.awaitingInvoice&&<span className="mt-1 block text-xs text-muted">Falta a nota fiscal do afiliado.</span>}{item.invoiceNumber&&<span className="mt-1 block text-xs text-muted">Nota {item.invoiceUrl?<a href={item.invoiceUrl} target="_blank" rel="noopener noreferrer" className="underline">{item.invoiceNumber}</a>:item.invoiceNumber}</span>}{item.status==='approved'&&note&&<span className="mt-1 block text-xs text-muted">{note}</span>}</td>
   <td className={td}>{item.status==='approved'?<div className="flex flex-wrap gap-2">
    {!!item.awaitingInvoice&&<button type="button" onClick={()=>onInvoice?.(item.id)} className="min-h-11 rounded-full bg-action px-4 font-bold text-white">Registrar nota do afiliado</button>}
    {canSend&&<button type="button" onClick={()=>onTransfer(item.id)} className="min-h-11 rounded-full bg-action px-4 font-bold text-white">Enviar Pix</button>}
    {canCheck&&<button type="button" onClick={()=>onCheck(item.id)} className="min-h-11 rounded-full border border-action px-4 font-bold text-action">Conferir no Asaas</button>}
    {canSettleByHand&&ready&&<button type="button" onClick={()=>onSelect(item.id)} className="min-h-11 rounded-full border border-outline px-4 font-bold text-action">Registrar Pix realizado</button>}
    {canSettleByHand&&<button type="button" onClick={()=>onCancel(item.id)} className="min-h-11 rounded-full border border-outline px-4 font-bold text-muted">Cancelar reserva</button>}
   </div>:<>{item.reference||'—'}{item.status==='paid'&&item.personType==='PF'&&item.netCents!=null&&<Link href={`/admin/payouts/${encodeURIComponent(item.id)}/rpa`} className="mt-2 flex min-h-11 w-fit items-center rounded-full border border-outline px-4 font-bold text-action">Abrir RPA</Link>}</>}</td>
  </tr>;
 })}</tbody></table></div>;
}
