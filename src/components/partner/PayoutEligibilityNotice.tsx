const money=(value:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value/100);
// A data vem como AAAA-MM-DD. Montamos o texto à mão porque `new Date('2026-12-10')` é meia-noite em
// UTC e apareceria como 09/12 no Brasil.
const dayText=(value?:string|null)=>{const parts=(value||'').split('-');return parts.length===3?`${parts[2]}/${parts[1]}/${parts[0]}`:null;};

export default function PayoutEligibilityNotice({qualifiedRestaurantCount,minimumRestaurantCount,pendingCycleCents=0,pendingDeductionCents=0,nextPayoutAt}:{qualifiedRestaurantCount:number;minimumRestaurantCount:number;pendingCycleCents?:number;pendingDeductionCents?:number;nextPayoutAt?:string|null}){
 const eligible=qualifiedRestaurantCount>=minimumRestaurantCount,next=dayText(nextPayoutAt);
 return <section className="rounded-2xl border border-outline bg-peach p-4 text-sm text-muted" aria-live="polite">
  <p className="font-bold text-ink">Restaurantes válidos para repasse: {qualifiedRestaurantCount} de {minimumRestaurantCount}</p>
  <p className="mt-1">As comissões fecham por mês. O que o restaurante pagou em um mês é repassado no <strong>dia 10 do mês seguinte</strong>, em um Pix só, sem valor mínimo.{next?` O próximo pagamento é em ${next}.`:''}</p>
  {pendingCycleCents>0&&<p className="mt-1">Fechando agora, para o próximo pagamento: <strong>{money(pendingCycleCents)}</strong>.</p>}
  {pendingDeductionCents>0&&<p className="mt-1 text-ink">Há <strong>{money(pendingDeductionCents)}</strong> a descontar, de cancelamento ou devolução ao restaurante. Esse valor sai do próximo fechamento.</p>}
  <p className="mt-1">{eligible?'Os valores liberados podem ser aprovados para Pix.':'Os valores já registrados aguardam a segunda indicação válida antes do repasse.'}</p>
 </section>;
}
