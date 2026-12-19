import { Fragment } from 'react';
import { ENTITY_LABELS, agoText, auditActionLabel, auditFieldLabel, auditValueText, dateTimeSecondsText, labelOf } from '@/lib/platform-admin-lists';
export type AuditChange={field:string;before:string|number|boolean|null;after:string|number|boolean|null};
export type AuditRow={id:string;actorId:string;actorEmail?:string|null;actorKind?:string;action:string;entityType:string;entityId:string;entityName?:string|null;restaurantId?:string|null;reason:string;createdAt:string;changes?:AuditChange[]};
const th='p-3 text-xs font-black uppercase tracking-wide',td='p-3 align-top';
const ACTORS:Record<string,string>={admin:'Administrador',affiliate:'Afiliado',system:'Sistema'};
// F3-T32: e-mail de quem fez, ação e registro em português, com o nome no lugar do identificador.
// LANC-T5: hora com segundos, e cada linha abre o antes e o depois com as identificações.
export default function AuditTable({items,now=Date.now()}:{items:AuditRow[];now?:number}){
 if(!items.length)return <p className="rounded-2xl border border-outline bg-white p-6 text-muted">Nenhuma ação registrada.</p>;
 return <div className="overflow-x-auto rounded-2xl border border-outline bg-white"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-peach"><tr><th className={th}>Quando</th><th className={th}>Quem fez</th><th className={th}>Ação</th><th className={th}>Registro</th><th className={th}>Motivo</th></tr></thead><tbody>{items.map(item=><Fragment key={item.id}><tr className="border-t border-outline">
  <td className={`${td} whitespace-nowrap`}>{dateTimeSecondsText(item.createdAt)}<span className="block text-xs text-muted">{agoText(item.createdAt,now)}</span></td>
  <td className={`${td} break-all`}>{item.actorEmail||<span className="text-muted">{item.actorId}</span>}{item.actorKind&&<span className="block text-xs text-muted">{labelOf(ACTORS,item.actorKind)}</span>}</td>
  <td className={td}>{auditActionLabel(item.entityType,item.action)}</td>
  <td className={td}><span className="block text-xs font-bold text-muted">{labelOf(ENTITY_LABELS,item.entityType)}</span>{item.restaurantId?<a href={`/admin/restaurants/${encodeURIComponent(item.restaurantId)}`} className="font-bold text-action underline">{item.entityName||'Sem nome'}</a>:item.entityName?<span>{item.entityName}</span>:<span className="break-all text-xs text-muted">{item.entityId}</span>}</td>
  <td className={`${td} whitespace-pre-wrap`}>{item.reason}</td>
 </tr><tr><td colSpan={5} className="px-3 pb-3"><details><summary className="inline-flex min-h-11 cursor-pointer items-center font-bold text-action underline">Ver detalhes</summary><div className="space-y-3 rounded-xl bg-peach p-4">
  {item.changes?.length?<table className="w-full text-left"><thead><tr><th className="py-1 pr-4">O que mudou</th><th className="py-1 pr-4">Antes</th><th className="py-1">Depois</th></tr></thead><tbody>{item.changes.map(change=><tr key={change.field} className="border-t border-outline"><td className="py-2 pr-4 font-bold">{auditFieldLabel(change.field)}</td><td className="break-words py-2 pr-4">{auditValueText(change.field,change.before)}</td><td className="break-words py-2">{auditValueText(change.field,change.after)}</td></tr>)}</tbody></table>:<p>Esta ação não guardou antes e depois.</p>}
  <dl className="space-y-1 break-all text-xs text-muted"><div><dt className="inline font-bold">Registro: </dt><dd className="inline">{item.entityId}</dd></div><div><dt className="inline font-bold">Quem fez: </dt><dd className="inline">{item.actorId}</dd></div><div><dt className="inline font-bold">Ação: </dt><dd className="inline">{item.action}</dd></div><div><dt className="inline font-bold">Linha da auditoria: </dt><dd className="inline">{item.id}</dd></div></dl>
 </div></details></td></tr></Fragment>)}</tbody></table></div>;
}
