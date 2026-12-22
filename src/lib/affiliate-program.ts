// LANC-T6 (João, 19/12/2026): a abertura é sem o programa de afiliados. Fecha só a entrada: página de candidatura, campo do
// código no cadastro e código do link de indicação. Portal, comissão e repasse de quem já indicou continuam.
// No servidor, a chave é AFFILIATES=off (deploy/ligar-regras.sh programa, no repositório do sistema).
// 21/12/2026 (AFIL-T5, pedido do João): abre junto com o cadastro, só no pacote da produção montado com "aberto". A chave do
// servidor continua valendo: com AFFILIATES=off, nenhum código é aceito.
export const AFFILIATES_OPEN: boolean = process.env.NEXT_PUBLIC_PRELAUNCH === 'off';
