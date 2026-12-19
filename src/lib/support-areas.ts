// Nomes das partes do sistema no chamado do restaurante (17/12/2026). Cópia da lista do sistema, em
// Anfc-Cardapios/frontend/src/lib/support-areas.ts: mudou lá, mudar aqui.
export const SUPPORT_AREA_LABELS: Record<string, string> = {
  PEDIDOS: 'Pedidos das mesas',
  CARDAPIO: 'Cardápio',
  GARCOM: 'Tela do garçom',
  TV: 'TV',
  DELIVERY: 'Cardápio online e delivery',
  PAGAMENTO: 'Assinatura e pagamento',
  GESTAO: 'Estoque e gestão',
  SITE: 'Site, cadastro ou página inicial',
  OUTRO: 'Outra parte',
  NAO_INFORMADO: 'Não informado',
};
export const supportAreaLabel = (area: string | null | undefined) => area ? SUPPORT_AREA_LABELS[area] ?? area : '';
