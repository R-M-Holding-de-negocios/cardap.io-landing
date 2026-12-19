'use client';

const plain = 'min-h-11 rounded-full border border-outline px-4 font-bold';
const ACTIONS: { action: string; label: string; title: string; from: string[]; primary?: boolean }[] = [
  { action: 'approve', label: 'Aprovar', title: 'Aprovar candidatura', from: ['pending'], primary: true },
  { action: 'reject', label: 'Rejeitar', title: 'Rejeitar candidatura', from: ['pending'] },
  { action: 'suspend', label: 'Suspender', title: 'Suspender afiliado', from: ['approved'] },
  { action: 'resume', label: 'Reativar', title: 'Reativar afiliado', from: ['suspended'] },
  { action: 'end', label: 'Encerrar participação', title: 'Encerrar participação', from: ['approved', 'suspended'] },
];

/** Encerrado recebe o que já ganhou; suspenso fica com o valor parado. Mesma regra da API. */
export const canPayAffiliate = (status: string) => status === 'approved' || status === 'ended';

export default function AffiliateStatusActions({ id, status, onChoose }: { id: string; status: string; onChoose: (path: string, label: string) => void }) {
  return <div className="flex flex-wrap gap-2">{ACTIONS.filter(item => item.from.includes(status)).map(item =>
    <button key={item.action} type="button" onClick={() => onChoose(`affiliates/${id}/${item.action}`, item.title)} className={item.primary ? 'min-h-11 rounded-full bg-action px-4 font-bold text-white' : plain}>{item.label}</button>)}</div>;
}

/** Aviso mostrado antes de confirmar o encerramento. */
export function EndParticipationNotice({ balanceCents, qualifiedRestaurantCount, minimumRestaurantCount, settleOnEnd = false }: { balanceCents: number; qualifiedRestaurantCount: number; minimumRestaurantCount: number; settleOnEnd?: boolean }) {
  const value = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(balanceCents / 100);
  return <div className="space-y-2 rounded-xl bg-peach p-4 text-sm">
    <p>O afiliado perde o acesso ao portal e não ganha mais comissões. <strong>Não dá para desfazer.</strong></p>
    {balanceCents > 0 ? <p>Saldo que ainda falta pagar: <strong>{value}</strong>. O repasse segue as regras de sempre, a partir do dia 10.</p> : <p>Não há valor a pagar.</p>}
    {balanceCents > 0 && qualifiedRestaurantCount < minimumRestaurantCount && <p>{settleOnEnd ? `Ao encerrar, ele recebe o saldo mesmo sem ${minimumRestaurantCount} restaurantes com pagamento válido.` : `Ele ainda não tem ${minimumRestaurantCount} restaurantes com pagamento válido. Sem isso, o valor não é liberado.`}</p>}
    <p>Se houver suspeita de fraude, use Suspender: o valor fica parado.</p>
  </div>;
}
