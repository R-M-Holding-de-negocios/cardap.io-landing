import { ENTITY_LABELS, agoText, auditActionLabel, dateTimeText, labelOf } from '@/lib/platform-admin-lists';
export type AuditRow={id:string;actorId:string;actorEmail?:string|null;action:string;entityType:string;entityId:string;entityName?:string|null;restaurantId?:string|null;reason:string;createdAt:string};
const th='p-3 text-xs font-black uppercase tracking-wide',td='p-3 align-top';
// F3-T32: e-mail de quem fez, ação e registro em português, com o nome no lugar do identificador.
export default function AuditTable({items,now=Date.now()}:{items:AuditRow[];now?:number}){
 if(!items.length)return <p className="rounded-2xl border border-outline bg-white p-6 text-muted">Nenhuma ação registrada.</p>;
 return <div className="overflow-x-auto rounded-2xl border border-outline bg-white"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-peach"><tr><th className={th}>Quando</th><th className={th}>Quem fez</th><th className={th}>Ação</th><th className={th}>Registro</th><th className={th}>Motivo</th></tr></thead><tbody>{items.map(item=><tr key={item.id} className="border-t border-outline">
  <td className={`${td} whitespace-nowrap`}>{dateTimeText(item.createdAt)}<span className="block text-xs text-muted">{agoText(item.createdAt,now)}</span></td>
  <td className={`${td} break-all`}>{item.actorEmail||<span className="text-muted">{item.actorId}</span>}</td>
  <td className={td}>{auditActionLabel(item.entityType,item.action)}</td>
  <td className={td}><span className="block text-xs font-bold text-muted">{labelOf(ENTITY_LABELS,item.entityType)}</span>{item.restaurantId?<a href={`/admin/restaurants/${encodeURIComponent(item.restaurantId)}`} className="font-bold text-action underline">{item.entityName||'Sem nome'}</a>:item.entityName?<span>{item.entityName}</span>:<span className="break-all text-xs text-muted">{item.entityId}</span>}</td>
  <td className={td}>{item.reason}</td>
 </tr>)}</tbody></table></div>;
}
