const money=(value:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value/100);
// A data vem como AAAA-MM-DD. Montamos o texto à mão porque `new Date('2026-12-10')` é meia-noite em
// UTC e apareceria como 09/12 no Brasil.
const dayText=(value?:string|null)=>{const parts=(value||'').split('-');return parts.length===3?`${parts[2]}/${parts[1]}/${parts[0]}`:null;};

export type PayoutUnlock='minimum'|'first_paid'|'ended'|'max_wait';
// LANC-T1: por que o repasse está liberado. Quem decide é a API, pela política de repasse que vale.
const UNLOCK_TEXT:Record<PayoutUnlock,string>={
 minimum:'Os valores liberados podem ser aprovados para Pix.',
 first_paid:'O afiliado já recebeu o primeiro repasse, então não precisa manter o mínimo. Os valores liberados podem ser aprovados para Pix.',
 max_wait:'O prazo máximo de espera passou. Os valores liberados seguem para conferência e podem ser aprovados para Pix.',
 ended:'A participação foi encerrada. O saldo que sobrou segue para conferência e pode ser aprovado para Pix.',
};

export default function PayoutEligibilityNotice({qualifiedRestaurantCount,minimumRestaurantCount,pendingCycleCents=0,pendingDeductionCents=0,nextPayoutAt,payoutUnlock,maxWaitDays}:{qualifiedRestaurantCount:number;minimumRestaurantCount:number;pendingCycleCents?:number;pendingDeductionCents?:number;nextPayoutAt?:string|null;payoutUnlock?:PayoutUnlock|null;maxWaitDays?:number|null}){
 const unlock=payoutUnlock===undefined?(qualifiedRestaurantCount>=minimumRestaurantCount?'minimum':null):payoutUnlock,next=dayText(nextPayoutAt);
 return <section className="rounded-2xl border border-outline bg-peach p-4 text-sm text-muted" aria-live="polite">
  <p className="font-bold text-ink">Restaurantes válidos para repasse: {qualifiedRestaurantCount} de {minimumRestaurantCount}</p>
  <p className="mt-1">As comissões fecham por mês. O que o restaurante pagou em um mês é repassado no <strong>dia 10 do mês seguinte</strong>, em um Pix só, sem valor mínimo.{next?` O próximo pagamento é em ${next}.`:''}</p>
  {pendingCycleCents>0&&<p className="mt-1">Fechando agora, para o próximo pagamento: <strong>{money(pendingCycleCents)}</strong>.</p>}
  {pendingDeductionCents>0&&<p className="mt-1 text-ink">Há <strong>{money(pendingDeductionCents)}</strong> a descontar, de cancelamento ou devolução ao restaurante. Esse valor sai do próximo fechamento.</p>}
  <p className="mt-1">{unlock?UNLOCK_TEXT[unlock]:maxWaitDays?`Os valores já registrados aguardam a segunda indicação válida. Se ela não vier, o saldo é liberado ${maxWaitDays} dias depois da primeira comissão válida, no próximo dia 10, após a nossa conferência.`:'Os valores já registrados aguardam a segunda indicação válida antes do repasse.'}</p>
 </section>;
}
