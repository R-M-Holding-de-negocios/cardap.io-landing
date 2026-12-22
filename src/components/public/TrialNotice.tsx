// Aviso do teste grátis no cadastro, antes do aceite. Texto aprovado em 22/12/2026 (Termos de Uso, 12.4): não mudar sem nova aprovação.
export const TRIAL_NOTICE = 'Durante o teste grátis, o sistema pode ter falhas. Mantenha outra forma de atender. Nossa responsabilidade é limitada, como explica a seção 12 dos Termos de Uso.';

export function TrialNotice({ days = 0 }: { days?: number }) {
  return days > 0 ? <p className="rounded-2xl border border-outline p-4 text-sm leading-relaxed">{TRIAL_NOTICE}</p> : null;
}
