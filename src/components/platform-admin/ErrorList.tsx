import { agoText, dateTimeSecondsText } from '@/lib/platform-admin-lists';
// LANC-T5: erros registrados pelo sistema. Usado na tela Erros e dentro do chamado.
export type ErrorRow={code:string;at:string;method:string;route:string;status:number;area:string;establishmentId:string|null;restaurantName:string|null;role:string|null;errorType:string;cause:string|null;frames:string|null;version:string|null};
const ROLES:Record<string,string>={OWNER:'Proprietário',MANAGER:'Gerente',STAFF:'Equipe',ADMIN:'Administrador'};
export default function ErrorList({items,now=Date.now()}:{items:ErrorRow[];now?:number}){
 return <ul className="space-y-3">{items.map(item=><li key={item.code} className="rounded-2xl border border-outline bg-white p-4 text-sm">
  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><p className="font-black">{item.code} · {item.area}</p><p className="text-muted">{dateTimeSecondsText(item.at)} · {agoText(item.at,now)}</p></div>
  <p className="mt-1">{item.establishmentId?<a href={`/admin/restaurants/${encodeURIComponent(item.establishmentId)}`} className="font-bold text-action underline">{item.restaurantName||'Restaurante sem nome'}</a>:<span className="text-muted">Sem restaurante identificado</span>}{item.role?` · ${ROLES[item.role]||item.role}`:''}</p>
  <details className="mt-1"><summary className="inline-flex min-h-11 cursor-pointer items-center font-bold text-action underline">Ver causa técnica</summary><dl className="space-y-2 rounded-xl bg-peach p-4"><div><dt className="font-bold">Onde</dt><dd className="break-all">{item.method==='JOB'?item.route:`${item.method} ${item.route}`} (resposta {item.status})</dd></div><div><dt className="font-bold">Causa</dt><dd className="break-words">{item.errorType==='response'?'Resposta de erro prevista no código':item.errorType}{item.cause?`: ${item.cause}`:''}</dd></div>{item.frames&&<div><dt className="font-bold">Linhas do código</dt><dd><pre className="overflow-x-auto text-xs">{item.frames}</pre></dd></div>}<div><dt className="font-bold">Versão</dt><dd>{item.version||'Não informada'}</dd></div></dl></details>
 </li>)}</ul>;
}
