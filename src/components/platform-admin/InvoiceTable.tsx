'use client';
// N-T1: notas da mensalidade (cardap.io -> restaurante). Spec no repositório do SaaS:
// docs/superpowers/specs/2026-12-03-nota-mensalidade-design.md.
// Enquanto não houver certificado digital, a nota é emitida no Emissor Nacional da NFS-e
// (grátis, com conta gov.br). Esta tela entrega o texto pronto para copiar e guarda o número.
import { useState } from 'react';
import FiscalPanel, { XmlImport, type InvoiceFiscalItem } from './InvoiceFiscal';

export type InvoiceAddress = { cep?: string; street?: string; number?: string; complement?: string; district?: string; city?: string; state?: string };
export type InvoiceRow = {
  id: string; status: string; amountCents: number; paymentId: string; createdAt: string;
  number: string | null; accessKey: string | null; pdfUrl: string | null; issuedAt: string | null; failReason: string | null; cancelDueAt: string | null;
  establishmentId: string; restaurantName: string; legalName: string; cpfCnpj: string; email: string; planName: string;
  address: InvoiceAddress | null; description: string;
} & Pick<InvoiceFiscalItem, 'fiscalStatus' | 'hasXml' | 'events'>;
/** Dados de preenchimento da nota (regras da contadora, 18/12/2026). O NBS só aparece quando confirmado. */
export type InvoiceFiscal = { serviceItem: string; nationalCode: string; nbs: string | null; issRetained: boolean };

export const EMISSOR = 'https://www.nfse.gov.br/EmissorNacional';
// Espaço normal no lugar do espaço fixo do Intl: este texto é feito para ser copiado e colado.
export const money = (cents: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100).replace(/ /g, ' ');
const date = (iso: string | null) => iso ? new Date(iso).toLocaleDateString('pt-BR') : '—';
const doc = (value: string) => value.length === 14 ? value.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5') : value.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
const cep = (value: string) => value.replace(/^(\d{5})(\d{3})$/, '$1-$2');

/** O texto que o João cola no Emissor Nacional: uma linha por campo, na ordem em que ele pede. */
export function noteText(item: InvoiceRow, fiscal: InvoiceFiscal) {
  const a = item.address || {};
  const rua = [a.street, a.number].filter(Boolean).join(', ');
  return [
    `Tomador: ${item.legalName || item.restaurantName}`,
    `CNPJ: ${doc(item.cpfCnpj)}`,
    `E-mail: ${item.email}`,
    `Endereço: ${rua}`,
    ...(a.complement ? [`Complemento: ${a.complement}`] : []),
    `Bairro: ${a.district || ''}`,
    `Cidade: ${a.city || ''}/${a.state || ''}`,
    `CEP: ${cep(a.cep || '')}`,
    `Valor: ${money(item.amountCents)}`,
    `Descrição: ${item.description}`,
    `Item da LC 116: ${fiscal.serviceItem}`,
    `Código de tributação nacional: ${fiscal.nationalCode}`,
    `NBS: ${fiscal.nbs || 'a confirmar com a contadora'}`,
    `ISS retido: ${fiscal.issRetained ? 'sim' : 'não'}`,
  ].join('\n');
}

/** Prazo para cancelar no emissor a nota de um pagamento estornado (Feira de Santana: dia 5 do mês seguinte). */
export function cancelNote(due: string, now = new Date()) {
  const [y, m, d] = due.split('-');
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now);
  const late = today > due;
  return { late, text: late ? `O prazo passou em ${d}/${m}/${y}: cancele no emissor e, se ele recusar, fale com a contadora.` : `Cancelar no emissor até ${d}/${m}/${y}` };
}
const STATUS: Record<string, string> = { pending: 'A emitir', requesting: 'Emitindo', issued: 'Emitida', failed: 'Falhou', canceled: 'Cancelada' };
const th = 'p-3 text-xs font-black uppercase tracking-wide', td = 'p-3 align-top';

export default function InvoiceTable({ items, fiscal, onIssued, onCanceled, onChanged = () => {} }: { items: InvoiceRow[]; fiscal: InvoiceFiscal; onIssued: (id: string, data: { number: string; accessKey: string; link: string }) => void; onCanceled: (id: string, protocol: string) => void; onChanged?: () => void }) {
  const [open, setOpen] = useState('');
  const [number, setNumber] = useState(''), [accessKey, setAccessKey] = useState(''), [link, setLink] = useState('');
  const [copied, setCopied] = useState(''), [protocol, setProtocol] = useState('');
  if (!items.length) return <p className="rounded-2xl border border-outline bg-white p-6 text-muted">Nenhuma nota por enquanto. Cada mensalidade paga aparece aqui.</p>;
  async function copy(item: InvoiceRow) {
    try { await navigator.clipboard.writeText(noteText(item, fiscal)); setCopied(item.id); } catch { setCopied(''); }
  }
  return <div className="overflow-x-auto rounded-2xl border border-outline bg-white"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-peach"><tr>
    <th className={th}>Restaurante</th><th className={th}>Plano</th><th className={th}>Valor</th><th className={th}>Pago em</th><th className={th}>Situação</th><th className={th}>Ação</th>
  </tr></thead><tbody>{items.map(item => <tr key={item.id} className="border-t border-outline align-top">
    <td className={td}><span className="font-bold">{item.restaurantName}</span><span className="block text-xs text-muted">{item.legalName || '—'}</span><span className="block text-xs text-muted">{doc(item.cpfCnpj)}</span></td>
    <td className={td}>{item.planName || '—'}</td>
    <td className={`${td} font-bold`}>{money(item.amountCents)}</td>
    <td className={`${td} whitespace-nowrap`}>{date(item.createdAt)}</td>
    <td className={td}>{STATUS[item.status] || item.status}
      {item.status === 'issued' && <span className="block text-xs text-muted">nº {item.number} · {date(item.issuedAt)}</span>}
      {item.pdfUrl && <a className="block text-xs font-bold text-action underline" href={item.pdfUrl} target="_blank" rel="noreferrer">{item.pdfUrl}</a>}
      {item.failReason && <span className="mt-1 block text-xs text-muted">{item.failReason}</span>}
      {item.status === 'issued' && item.cancelDueAt && <strong className={`mt-1 block text-xs ${cancelNote(item.cancelDueAt).late ? 'text-red-700' : 'text-action'}`}>Pagamento estornado. {cancelNote(item.cancelDueAt).text}</strong>}
      <FiscalPanel item={item} onSaved={onChanged} />
    </td>
    <td className={td}>{item.status === 'issued' && item.cancelDueAt ? <form className="flex flex-col gap-2" onSubmit={event => { event.preventDefault(); onCanceled(item.id, protocol); setProtocol(''); }}>
      <a href={EMISSOR} target="_blank" rel="noreferrer" className="min-h-11 rounded-full border border-outline px-4 py-2.5 text-center font-bold text-action">Abrir o Emissor Nacional</a>
      <label className="text-xs font-bold">Protocolo do cancelamento<input value={protocol} onChange={e => setProtocol(e.target.value)} required maxLength={120} className="mt-1 min-h-11 w-full rounded-xl border border-outline px-3" /></label>
      <button type="submit" className="min-h-11 rounded-full bg-action px-4 font-bold text-white">Registrar cancelamento</button>
    </form> : item.status === 'issued' ? (item.hasXml ? <span className="text-xs text-muted">XML guardado</span> : <XmlImport id={item.id} onSaved={onChanged} />) : item.status === 'canceled' ? '—' : <div className="flex flex-col gap-2">
      <button type="button" onClick={() => void copy(item)} className="min-h-11 rounded-full border border-outline px-4 font-bold text-action">{copied === item.id ? 'Dados copiados' : 'Copiar dados da nota'}</button>
      <a href={EMISSOR} target="_blank" rel="noreferrer" className="min-h-11 rounded-full border border-outline px-4 py-2.5 text-center font-bold text-action">Abrir o Emissor Nacional</a>
      <XmlImport id={item.id} onSaved={onChanged} />
      {open === item.id
        ? <form className="flex flex-col gap-2" onSubmit={event => { event.preventDefault(); onIssued(item.id, { number, accessKey, link }); setOpen(''); setNumber(''); setAccessKey(''); setLink(''); }}>
            <label className="text-xs font-bold">Número da nota<input value={number} onChange={e => setNumber(e.target.value)} required maxLength={60} className="mt-1 min-h-11 w-full rounded-xl border border-outline px-3" /></label>
            <label className="text-xs font-bold">Chave de acesso (opcional)<input value={accessKey} onChange={e => setAccessKey(e.target.value)} maxLength={60} className="mt-1 min-h-11 w-full rounded-xl border border-outline px-3" /></label>
            <label className="text-xs font-bold">Link da nota (opcional)<input value={link} onChange={e => setLink(e.target.value)} maxLength={500} placeholder="https://" className="mt-1 min-h-11 w-full rounded-xl border border-outline px-3" /></label>
            <button type="submit" className="min-h-11 rounded-full bg-action px-4 font-bold text-white">Salvar</button>
          </form>
        : <button type="button" onClick={() => setOpen(item.id)} className="min-h-11 rounded-full bg-action px-4 font-bold text-white">Registrar nota emitida</button>}
    </div>}</td>
  </tr>)}</tbody></table></div>;
}
