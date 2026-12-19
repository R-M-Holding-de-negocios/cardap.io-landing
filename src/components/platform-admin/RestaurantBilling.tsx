import { CONTRACT_STATUS_LABELS, EVENT_STATUS_LABELS, IGNORE_REASON_LABELS, PAYMENT_METHOD_LABELS, billingErrorLabel, dateTime, eventTypeLabel, label, money, safeInvoiceUrl } from '@/lib/platform-admin-billing';

export type BillingContract = {
  id: string; planId: string; amountCents: number; paymentMethod: string; status: string; createdAt: string; updatedAt: string;
  hasCustomer: boolean; hasPayment: boolean; hasSubscription: boolean; invoiceUrl: string | null;
  lastErrorCode: string | null; lastErrorAt: number | null;
  providerCustomerId: string | null; providerPaymentId: string | null; providerSubscriptionId: string | null;
  /** F3-T27: primeira mensalidade confirmada e, se o dono cancelou, o cancelamento. */
  firstPaidAt?: string | null; cancellation?: BillingCancellation | null;
};
export type BillingCancellation = { requestedAt: string; accessUntil: string; accessEndedAt: string | null; refundCents: number | null; refundStatus: string | null; refundLastError: string | null; subscriptionRemoved: boolean | number };
const REFUND_STATUS: Record<string, string> = { pending: 'pedida ao Asaas, em andamento', done: 'feita', failed: 'não saiu; o sistema tenta de novo a cada 30 minutos', denied: 'negada pelo Asaas' };
/** Linhas do cancelamento pedido pelo dono, para a ficha do restaurante. */
export function cancellationLines(cancellation: BillingCancellation): string[] {
  return [
    `Cancelada pelo dono em ${dateTime(cancellation.requestedAt)}.`,
    cancellation.accessEndedAt ? `Acesso encerrado em ${dateTime(cancellation.accessEndedAt)}.` : `Acesso até ${dateTime(cancellation.accessUntil)}.`,
    cancellation.refundCents === null ? 'Sem devolução: nada tinha sido pago, o dono só quis cancelar ou já tinham passado os 7 dias.' : `Devolução de ${money(cancellation.refundCents)}: ${REFUND_STATUS[cancellation.refundStatus ?? ''] ?? 'situação desconhecida'}.`,
    ...(cancellation.subscriptionRemoved ? [] : ['A assinatura ainda não foi removida no Asaas; o sistema tenta de novo a cada minuto.']),
  ];
}
/** F3-T35: troca de plano pedida pelo dono (só leitura; o painel não cria troca). */
export type PlanChange = { id: string; direction: 'up' | 'down'; fromPlan: string; toPlan: string; status: string; differenceCents: number; requestedAt: string; appliedAt: string | null; effectiveAt: string | null; providerPaymentId: string | null; cancelReason: string | null; refundedAt: string | null };
const PLAN_NAMES: Record<string, string> = { basic_v1: 'Básico', essential_v2: 'Essencial', pro_v2: 'Pro' };
const PLAN_CHANGE_STATUS: Record<string, string> = { awaiting_payment: 'aguardando pagamento', scheduled: 'agendada', applied: 'aplicada', canceled: 'cancelada', expired: 'vencida' };
/** Uma linha por troca: de qual plano para qual, quanto foi cobrado e em que pé está. */
export function planChangeLine(change: PlanChange): string {
  const from = PLAN_NAMES[change.fromPlan] ?? change.fromPlan, to = PLAN_NAMES[change.toPlan] ?? change.toPlan;
  const what = change.direction === 'up' ? `Subiu de ${from} para ${to}` : `Descida de ${from} para ${to}`;
  const charge = change.differenceCents > 0 ? money(change.differenceCents) : 'sem cobrança';
  let status = PLAN_CHANGE_STATUS[change.status] ?? change.status;
  if (change.status === 'scheduled' && change.effectiveAt) status = `agendada para ${change.effectiveAt.slice(0, 10).split('-').reverse().join('/')}`;
  if (change.refundedAt) status += ', diferença devolvida';
  return `${what} · ${charge} · ${status}`;
}
export type BillingEvent = { eventType: string; processingStatus: string; ignoreReason: string | null; receivedAt: string; contractId: string | null };

const empty = 'rounded-2xl border border-outline bg-white p-5 text-muted';
const code = 'break-all font-mono text-xs';

export default function RestaurantBilling({ contracts, events, planChanges }: { contracts: BillingContract[]; events: BillingEvent[]; planChanges?: PlanChange[] }) {
  return <div className="space-y-6">
    {planChanges && <section aria-labelledby="plan-changes-title" className="space-y-3">
      <h2 id="plan-changes-title" className="text-xl font-black">Trocas de plano</h2>
      {planChanges.length === 0 ? <p className={empty}>Nenhuma troca de plano neste restaurante.</p> : <ul className="space-y-2">{planChanges.map(item => <li key={item.id} className="rounded-2xl border border-outline bg-white p-4 text-sm">
        <p className="font-bold">{planChangeLine(item)}</p>
        <p className="text-muted">Pedida em {dateTime(item.requestedAt)}{item.appliedAt ? ` · aplicada em ${dateTime(item.appliedAt)}` : ''}{item.cancelReason ? ` · motivo: ${item.cancelReason}` : ''}</p>
        {item.providerPaymentId && <p className="text-muted">Cobrança no Asaas: <span className={code}>{item.providerPaymentId}</span></p>}
      </li>)}</ul>}
    </section>}
    <section aria-labelledby="contracts-title" className="space-y-3">
      <h2 id="contracts-title" className="text-xl font-black">Contratos</h2>
      {contracts.length === 0 ? <p className={empty}>Nenhum contrato de cobrança para este restaurante.</p> : contracts.map(contract => {
        const invoice = safeInvoiceUrl(contract.invoiceUrl), failure = billingErrorLabel(contract.lastErrorCode);
        return <article key={contract.id} className="rounded-2xl border border-outline bg-white p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-black">{label(CONTRACT_STATUS_LABELS, contract.status)}</h3>
            <p className="font-bold">{money(contract.amountCents)} por mês · {label(PAYMENT_METHOD_LABELS, contract.paymentMethod)}</p>
          </div>
          <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <div><dt className="font-bold text-muted">Plano</dt><dd>{contract.planId}</dd></div>
            <div><dt className="font-bold text-muted">Criado em</dt><dd>{dateTime(contract.createdAt)}</dd></div>
            <div><dt className="font-bold text-muted">Última mudança</dt><dd>{dateTime(contract.updatedAt)}</dd></div>
            <div><dt className="font-bold text-muted">Fatura</dt><dd>{invoice ? <a href={invoice} target="_blank" rel="noopener noreferrer" className="font-bold text-action underline">Abrir fatura no Asaas</a> : '—'}</dd></div>
            <div><dt className="font-bold text-muted">Cliente no Asaas</dt><dd className={code}>{contract.providerCustomerId || 'não criado'}</dd></div>
            <div><dt className="font-bold text-muted">Cobrança no Asaas</dt><dd className={code}>{contract.providerPaymentId || 'não criada'}</dd></div>
            <div><dt className="font-bold text-muted">Assinatura no Asaas</dt><dd className={code}>{contract.providerSubscriptionId || 'não criada'}</dd></div>
            <div><dt className="font-bold text-muted">Contrato</dt><dd className={code}>{contract.id}</dd></div>
          </dl>
          {contract.cancellation && <div role="note" className={`mt-4 rounded-xl border p-3 text-sm ${['failed', 'denied'].includes(contract.cancellation.refundStatus ?? '') ? 'border-red-300 bg-red-50 text-red-900' : 'border-outline bg-cream'}`}>
            {cancellationLines(contract.cancellation).map(line => <p key={line}>{line}</p>)}
            {contract.cancellation.refundLastError && contract.cancellation.refundStatus !== 'done' && <p className="mt-1">Código: <span className={code}>{contract.cancellation.refundLastError}</span></p>}
          </div>}
          {failure && <div role="note" className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900">
            <p className="font-bold">{failure}</p>
            <p className="mt-1">Código: <span className={code}>{contract.lastErrorCode}</span> · {dateTime(contract.lastErrorAt)}</p>
          </div>}
        </article>;
      })}
    </section>
    <section aria-labelledby="events-title" className="space-y-3">
      <h2 id="events-title" className="text-xl font-black">Eventos do Asaas</h2>
      {events.length === 0 ? <p className={empty}>Nenhum evento do Asaas registrado para este restaurante. Eventos anteriores a 25/11/2026 não guardam o restaurante.</p>
        : <div className="overflow-x-auto rounded-2xl border border-outline bg-white"><table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-peach"><tr><th className="p-4">Recebido em</th><th className="p-4">Evento</th><th className="p-4">Tratamento</th><th className="p-4">Motivo</th></tr></thead>
          <tbody>{events.map((event, index) => <tr key={`${event.receivedAt}-${index}`} className="border-t border-outline">
            <td className="p-4">{dateTime(event.receivedAt)}</td>
            <td className={`p-4 ${code}`}>{eventTypeLabel(event.eventType)}</td>
            <td className="p-4">{label(EVENT_STATUS_LABELS, event.processingStatus)}</td>
            <td className="p-4">{event.processingStatus === 'ignored' ? (event.ignoreReason ? label(IGNORE_REASON_LABELS, event.ignoreReason) : 'Motivo não registrado') : '—'}</td>
          </tr>)}</tbody>
        </table></div>}
    </section>
  </div>;
}
