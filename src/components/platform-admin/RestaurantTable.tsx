'use client';
import type { RestaurantPromotionData } from './RestaurantPromotion';
import { ATTENTION_CODES, ATTENTION_LABELS, type AttentionCode } from '@/lib/platform-admin-attention';
import { PLAN_LABELS, SUBSCRIPTION_LABELS, agoText, dateText, labelOf } from '@/lib/platform-admin-restaurants';
export type RestaurantRow={management?:{earlyAccess:boolean;byPlan:boolean;available:boolean}|null;online?:{earlyAccess:boolean;byPlan:boolean;available:boolean}|null;promotion?:RestaurantPromotionData|null;id:string;name:string|null;subscriptionStatus:string|null;subscriptionPlan:string|null;accessStatus:string;affiliate:string|null;userCount:number;supportCount:number;createdAt:string|null;lastAccessAt?:number|null;billingAttention?:'missing_subscription'|null;attention?:string[];ownerName?:string|null;ownerEmail?:string|null;ownerPhone?:string|null;usage?:{tables:number;menuItems:number;staff:number;ordersLast7Days:number;lastAccessAt:number|null}};
// Linha de API antiga traz só `billingAttention`; a atual traz todas as condições em `attention`.
const marks=(item:RestaurantRow):AttentionCode[]=>{const codes=item.attention||(item.billingAttention?[item.billingAttention]:[]);return ATTENTION_CODES.filter(code=>codes.includes(code));};
// Contato do dono (decisão do João em 26/11/2026). Linha de API antiga não traz os campos.
export function OwnerContact({item}:{item:Pick<RestaurantRow,'ownerName'|'ownerEmail'|'ownerPhone'>}){
 if(!item.ownerName&&!item.ownerEmail&&!item.ownerPhone)return <span className="text-muted">Sem contato cadastrado</span>;
 return <>{item.ownerName&&<span className="block font-bold">{item.ownerName}</span>}{item.ownerEmail&&<a href={`mailto:${item.ownerEmail}`} className="block break-all text-action underline">{item.ownerEmail}</a>}{item.ownerPhone&&<span className="block">{item.ownerPhone}</span>}</>;
}
const th='p-3 text-xs font-black uppercase tracking-wide',td='p-3 align-top';
// F3-T32 (pedido do João em 01/12/2026): datas do cadastro e do último acesso, estados em português
// e sem o identificador comprido embaixo do nome (ele continua no endereço da ficha e na busca).
export default function RestaurantTable({items,onAction,now=Date.now()}:{items:RestaurantRow[];onAction:(id:string,action:'suspend'|'resume')=>void;now?:number}){
 if(items.length===0)return <p className="rounded-2xl border border-outline bg-white p-6 text-muted">Nenhum restaurante encontrado.</p>;
 return <div className="overflow-x-auto rounded-2xl border border-outline bg-white"><table className="w-full min-w-[980px] text-left text-sm"><thead className="bg-peach"><tr><th className={th}>Restaurante</th><th className={th}>Responsável</th><th className={th}>Cadastro</th><th className={th}>Último acesso</th><th className={th}>Assinatura</th><th className={th}>Plano</th><th className={th}>Indicação</th><th className={th}>Acesso</th></tr></thead><tbody>{items.map(item=><tr key={item.id} className="border-t border-outline">
  <td className={td}><a href={`/admin/restaurants/${encodeURIComponent(item.id)}`} className="font-bold text-action underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">{item.name||'Sem nome'}</a><span className="block text-xs text-muted">{item.userCount} {item.userCount===1?'usuário':'usuários'}{item.supportCount>0?` · ${item.supportCount} ${item.supportCount===1?'chamado':'chamados'}`:''}</span></td>
  <td className={td}><OwnerContact item={item}/></td>
  <td className={`${td} whitespace-nowrap`}>{dateText(item.createdAt)}<span className="block text-xs text-muted">{item.createdAt?agoText(item.createdAt,now):''}</span></td>
  <td className={`${td} whitespace-nowrap`}>{item.lastAccessAt?<>{agoText(item.lastAccessAt,now)}<span className="block text-xs text-muted">{dateText(item.lastAccessAt)}</span></>:<span className="text-muted">nunca entrou</span>}</td>
  <td className={td}>{labelOf(SUBSCRIPTION_LABELS,item.subscriptionStatus)}{marks(item).map(code=><span key={code} title={ATTENTION_LABELS[code].help} className="mt-1 block w-fit rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-xs font-bold text-red-800">{ATTENTION_LABELS[code].label}<span className="sr-only">. {ATTENTION_LABELS[code].help}</span></span>)}</td>
  <td className={td}>{labelOf(PLAN_LABELS,item.subscriptionPlan)}</td>
  <td className={td}>{item.affiliate||'—'}</td>
  <td className={td}><span className={`block font-bold ${item.accessStatus==='suspended'?'text-red-800':''}`}>{item.accessStatus==='suspended'?'Suspenso':'Ativo'}</span><button type="button" onClick={()=>onAction(item.id,item.accessStatus==='suspended'?'resume':'suspend')} className="mt-1 min-h-11 text-left font-bold text-action underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">{item.accessStatus==='suspended'?'Reativar acesso':'Suspender acesso'}</button></td>
 </tr>)}</tbody></table></div>;
}
