import ErrorList,{type ErrorRow} from '@/components/platform-admin/ErrorList';
import { dateTimeText } from '@/lib/platform-admin-lists';
// LANC-T5: o relato de erro dentro do chamado: quando, o que apareceu, aparelho, prints e erros do mesmo horário.
export type ReportTicket={category?:string;occurredAt?:string;screen?:string;errorCode?:string|null;context?:{version?:string|null;browser?:string|null;device?:string|null}|null;evidence?:string[]};
export default function ReportDetail({ticket,errors=[]}:{ticket:ReportTicket;errors?:ErrorRow[]}){
 const evidence=(ticket.evidence||[]).filter(id=>/^[\da-f-]{36}$/i.test(id)),context=ticket.context;
 if(!ticket.occurredAt&&!evidence.length)return null;
 return <div className="space-y-4">{ticket.occurredAt&&<dl className="grid gap-3 rounded-xl border border-outline p-4 text-sm sm:grid-cols-2">
  <div><dt className="font-bold">Aconteceu em</dt><dd>{dateTimeText(ticket.occurredAt)}</dd></div>
  <div><dt className="font-bold">Código do erro</dt><dd>{ticket.errorCode||'Não informado'}</dd></div>
  <div className="sm:col-span-2"><dt className="font-bold">O que apareceu na tela</dt><dd className="whitespace-pre-wrap break-words">{ticket.screen}</dd></div>
  <div><dt className="font-bold">Aparelho</dt><dd className="break-words">{context?.device||'Não informado'}{context?.browser&&<span className="block text-xs text-muted">{context.browser}</span>}</dd></div>
  <div><dt className="font-bold">Versão do sistema</dt><dd className="break-all">{context?.version||'Não informada'}</dd></div>
 </dl>}
 {evidence.length>0&&<div><h3 className="font-black">Prints</h3><ul className="mt-2 flex flex-wrap gap-3">{evidence.map((id,index)=>{const url=`/api/platform-admin/support/evidence/${id}`;return <li key={id}><a href={url} target="_blank" rel="noreferrer"><img src={url} alt={`Print ${index+1} do chamado: abrir em tamanho real`} className="h-40 w-40 rounded-xl border border-outline object-cover"/></a></li>;})}</ul></div>}
 {ticket.occurredAt&&<div><h3 className="font-black">Erros registrados perto desse horário</h3>{errors.length?<div className="mt-2"><ErrorList items={errors}/></div>:<p className="text-sm text-muted">Nenhum erro do servidor foi registrado para este chamado. O problema pode estar no navegador, na internet ou no uso da tela.</p>}</div>}</div>;
}
