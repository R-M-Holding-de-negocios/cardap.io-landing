// Convite com teste grátis (CONV-T1): textos do link que o admin manda e do cadastro que ele abre.
export type TrialOffer = { planId: string; days: number; priceCents: number };
export const INVITE_PLANS: Record<string, { name: string; priceCents: number }> = {
  basic: { name: 'Básico', priceCents: 5900 }, essential: { name: 'Essencial', priceCents: 8900 }, pro: { name: 'Pro', priceCents: 12900 },
};
const price = (cents: number) => `R$ ${cents % 100 ? (cents / 100).toFixed(2).replace('.', ',') : cents / 100}`;
const daysText = (days: number) => `${days} ${days === 1 ? 'dia' : 'dias'} grátis`;

export function trialInviteMessage({ planId, days }: { planId: string; days: number }, link: string): string {
  const plan = INVITE_PLANS[planId];
  return `Oi! Aqui é do cardap.io. Seu convite dá ${daysText(days)} no plano ${plan.name}, sem cartão. Depois fica ${price(plan.priceCents)} por mês, e você pode parar antes sem pagar nada. Para começar: ${link}`;
}
/** Sem número: o WhatsApp abre e o admin escolhe o contato. Não guardamos telefone de quem ainda não se cadastrou. */
export const trialInviteWhatsapp = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
export const trialInviteText = ({ planId, days, priceCents }: TrialOffer) => ({
  title: `${daysText(days)} no plano ${INVITE_PLANS[planId]?.name ?? ''}`.trim(),
  line: `Nada é cobrado agora. Depois do teste, ${price(priceCents)} por mês. Se não quiser continuar, é só não pagar.`,
});
/** Só o 404 quer dizer "convite não vale mais". Limite de acessos ou servidor fora é falha: a pessoa tenta de novo. */
export async function readInvite(response: Response) {
  if (response.ok) return response.json();
  if (response.status === 404) return null;
  throw new Error('invite_unavailable');
}
