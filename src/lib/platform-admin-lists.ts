// Listas do painel do administrador além de Restaurantes (F3-T32 do repositório do sistema):
// afiliados, atendimento, repasses e auditoria com datas, ordem, período e textos em português.
// Pedido do João em 01/12/2026 ("ficou bom, faz nas outras").
export { PERIOD_OPTIONS, agoText, dateText, labelOf } from './platform-admin-restaurants';

/** Espera depois da última tecla antes de consultar a busca. */
export const SEARCH_WAIT_MS = 400;

export const AFFILIATE_SORT_OPTIONS = [['newest', 'Mais novos primeiro'], ['oldest', 'Mais antigos primeiro'], ['name', 'Nome (A a Z)'], ['restaurants', 'Mais indicações']] as const;
export const SUPPORT_SORT_OPTIONS = [['newest', 'Mais novos primeiro'], ['oldest', 'Mais antigos primeiro'], ['updated', 'Última movimentação']] as const;

export const AFFILIATE_STATUS_LABELS: Record<string, string> = { pending: 'Pendente', approved: 'Aprovado', rejected: 'Rejeitado', suspended: 'Suspenso', ended: 'Encerrado' };
export const REFERRAL_STATUS_LABELS: Record<string, string> = { pending: 'Aguardando revisão', approved: 'Aprovada', rejected: 'Rejeitada' };
export const PAYOUT_STATUS_LABELS: Record<string, string> = { approved: 'Aprovado', paid: 'Pago', canceled: 'Cancelado' };
export const SUPPORT_ACTION_LABELS: Record<string, string> = { assign: 'Assumiu o chamado', note: 'Nota interna', close: 'Encerrou', reopen: 'Reabriu' };

export const ENTITY_LABELS: Record<string, string> = {
  restaurant: 'Restaurante', affiliate: 'Afiliado', referral: 'Indicação', payout: 'Repasse', support: 'Atendimento', user: 'Usuário', customer: 'Cliente', platform_admin: 'Administrador', tax_table: 'Tabela de imposto', service_invoice: 'Nota da mensalidade', export: 'Planilha',
};
const AUDIT_ACTIONS: Record<string, string> = {
  billing_retry: 'Tentou a cobrança de novo', billing_checked: 'Conferiu a cobrança no Asaas', billing_released_manually: 'Liberou o acesso manualmente',
  'restaurant.management_enable': 'Ligou a Gestão', 'restaurant.management_disable': 'Desligou a Gestão',
  'restaurant.erasure_hold': 'Segurou a exclusão dos dados', 'restaurant.erasure_release': 'Soltou a exclusão dos dados',
  'restaurant.online_enable': 'Ligou o cardápio online', 'restaurant.online_disable': 'Desligou o cardápio online',
  affiliate_ended: 'Encerrou a participação do afiliado',
  affiliate_promotion_set: 'Mudou a promoção do afiliado', affiliate_password_reset_issued: 'Gerou link de nova senha', affiliate_password_reset_used: 'Afiliado usou o link de nova senha',
  affiliate_tax_profile_saved: 'Afiliado mudou o cadastro fiscal', affiliate_tax_profile_confirmed: 'Confirmou o cadastro fiscal do afiliado',
  affiliate_pix_key_changed: 'Afiliado trocou a chave Pix', affiliate_pix_key_confirmed: 'Confirmou o titular da chave Pix nova',
  pix_key_viewed: 'Viu a chave Pix', payout_approved: 'Aprovou repasse', payout_paid: 'Registrou Pix pago', payout_canceled: 'Cancelou repasse',
  payout_taxes: 'Calculou os descontos do repasse', payout_invoice_registered: 'Registrou a nota do afiliado', tax_table_created: 'Cadastrou tabela de imposto', tax_table_confirmed: 'Confirmou tabela de imposto',
  'restaurant.affiliate_set': 'Definiu o afiliado do restaurante', 'waitlist.invite_created': 'Gerou convite da lista de espera',
  'signup_invite.created': 'Criou convite com teste grátis', 'signup_invite.canceled': 'Cancelou convite com teste grátis',
  payout_transfer_requested: 'Enviou o Pix do repasse', payout_reference_replaced: 'Trocou a referência do repasse pela do Pix',
  service_invoice_issued: 'Registrou a nota da mensalidade', service_invoice_canceled: 'Cancelou a nota da mensalidade',
  service_invoice_xml: 'Importou o XML da nota', service_invoice_fiscal: 'Mudou a situação fiscal da nota', export_downloaded: 'Baixou a planilha do mês',
  support_assign: 'Assumiu o chamado', support_note: 'Nota no chamado', support_close: 'Encerrou o chamado', support_reopen: 'Reabriu o chamado',
  'customer.suspend': 'Suspendeu a conta do cliente', 'customer.reactivate': 'Reativou a conta do cliente',
  user_password_reset_issued: 'Gerou link de nova senha', user_password_reset_used: 'Usou o link de nova senha', platform_admin_recovery: 'Recuperação de acesso do administrador', platform_admin_added: 'Cadastrou um administrador',
};
// Ações gravadas só com a nova situação; o sentido depende do tipo do registro.
const STATUS_ACTIONS: Record<string, Record<string, string>> = {
  restaurant: { suspended: 'Suspendeu o acesso', active: 'Reativou o acesso' },
  affiliate: { approved: 'Aprovou ou reativou', rejected: 'Rejeitou a candidatura', suspended: 'Suspendeu o afiliado', pending: 'Voltou para pendente' },
  referral: { approved: 'Aprovou a indicação', rejected: 'Rejeitou a indicação' },
};
/** Ação da auditoria em português; código desconhecido aparece como veio. */
export function auditActionLabel(entityType: string, action: string): string {
  return STATUS_ACTIONS[entityType]?.[action] || AUDIT_ACTIONS[action] || action;
}

/** 01/12/2026 14:05, no horário de Brasília. */
export function dateTimeText(value: string | number | null | undefined): string {
  const time = typeof value === 'number' ? value : value ? Date.parse(value) : Number.NaN;
  return Number.isNaN(time) ? '—' : new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).format(time);
}
/** Com segundos, para cruzar a auditoria com os erros (LANC-T5). */
export function dateTimeSecondsText(value: string | null | undefined): string {
  const time = value ? Date.parse(value) : Number.NaN;
  return Number.isNaN(time) ? '—' : new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'America/Sao_Paulo' }).format(time);
}

const AUDIT_FIELDS: Record<string, string> = {
  status: 'Situação', accountStatus: 'Situação da conta', contractStatus: 'Situação da cobrança', lastErrorCode: 'Último erro da cobrança',
  held: 'Exclusão segurada', confirmed: 'Conferido', earlyAccess: 'Acesso antecipado', active: 'Promoção ativa',
  amountCents: 'Valor', inssCents: 'INSS', irrfCents: 'Imposto de renda', issCents: 'ISS', otherCents: 'Outros descontos', netCents: 'Valor líquido',
  number: 'Número da nota', reference: 'Referência do pagamento', protocol: 'Protocolo', fiscalStatus: 'Situação fiscal',
  planId: 'Plano', trialDays: 'Dias de teste grátis', discountPercent: 'Desconto (%)', discountMonths: 'Meses com desconto', validUntil: 'Válida até',
  code: 'Código do afiliado', type: 'Tipo da chave Pix', changed: 'Campos alterados', personType: 'Tipo de pessoa', taxRegime: 'Regime tributário',
  kind: 'Tabela', validFrom: 'Vale desde', validTo: 'Vale até', reason: 'Motivo', differences: 'Diferenças encontradas', rows: 'Linhas na planilha',
};
const AUDIT_VALUES: Record<string, string> = {
  active: 'Ativo', suspended: 'Suspenso', pending: 'Pendente', approved: 'Aprovado', rejected: 'Rejeitado', ended: 'Encerrado', paid: 'Pago', canceled: 'Cancelado',
  issued: 'Emitida', requesting: 'Emitindo', failed: 'Falhou', OPEN: 'Aberto', CLOSED: 'Encerrado', PF: 'Pessoa física', PJ: 'Pessoa jurídica',
  waiting: 'Aguardando', basic: 'Básico', essential: 'Essencial', pro: 'Pro',
  mei: 'MEI', simples: 'Simples Nacional', EMAIL: 'E-mail', PHONE: 'Celular', EVP: 'Chave aleatória',
  pending_payment: 'Aguardando pagamento', overdue: 'Em atraso', trialing: 'Em teste grátis', refunded: 'Devolvido',
  misuse: 'Uso em desacordo com os Termos', security: 'Segurança', authority: 'Ordem de autoridade', underage: 'Menor de 18 anos',
  legalName: 'Nome', nit: 'NIT/PIS', municipalRegistration: 'Inscrição municipal', personType: 'Tipo de pessoa', taxRegime: 'Regime tributário',
};
export const auditFieldLabel = (field: string) => AUDIT_FIELDS[field] || field;
/** Valor do antes e do depois em português: dinheiro em reais, sim ou não, e vazio como "não havia". */
export function auditValueText(field: string, value: string | number | boolean | null): string {
  if (value === null || value === '') return 'Não havia';
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
  if (typeof value === 'number') return field.endsWith('Cents') ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value / 100) : String(value);
  return field === 'number' || field === 'reference' || field === 'protocol' || field === 'code' ? value : value.split(', ').map(part => AUDIT_VALUES[part] || part).join(', ');
}

/** "2026-11" vira "11/2026". */
export const monthText = (value: string | null | undefined) => (value && /^\d{4}-\d{2}$/.test(value) ? `${value.slice(5)}/${value.slice(0, 4)}` : value || '—');

/** Endereço da consulta de uma lista do admin; filtro vazio não vai. */
export function listQuery(path: string, filters: Record<string, string>, limit = 20): string {
  const params = new URLSearchParams({ limit: String(limit) });
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  return `/api/platform-admin/${path}?${params}`;
}
