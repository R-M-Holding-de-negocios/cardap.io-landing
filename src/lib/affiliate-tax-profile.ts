// Cadastro fiscal do afiliado (prioridade 2, parte B). As regras ficam no sistema
// (worker/src/affiliate-tax-profile.ts); aqui só os textos e o formato.
export type TaxProfile = {
  personType: 'PF' | 'PJ' | null; document: string | null; legalName: string; nit: string; taxRegime: string; municipalRegistration: string;
  filled: boolean; confirmed: boolean; confirmedAt: string | null;
};
export const TAX_REGIMES: readonly (readonly [string, string])[] = [['simples', 'Simples Nacional'], ['mei', 'MEI'], ['outro', 'Outro (Lucro Presumido, Lucro Real)']];
export const taxProfileStatus = (profile: TaxProfile) => profile.confirmed ? 'Conferido' : profile.filled ? 'Em conferência' : 'Falta preencher';
/** Só os campos do tipo de pessoa: o sistema recusa NIT de empresa e regime de pessoa física. */
export const taxProfileBody = (profile: Pick<TaxProfile, 'personType' | 'legalName' | 'nit' | 'taxRegime' | 'municipalRegistration'>) => ({
  legalName: profile.legalName, municipalRegistration: profile.municipalRegistration,
  ...(profile.personType === 'PF' ? { nit: profile.nit } : { taxRegime: profile.taxRegime }),
});
