// Novo aceite dos documentos legais no portal do afiliado. Mesma regra do painel do restaurante
// (Anfc-Cardapios/frontend/src/lib/legal-notice.ts): a API diz o que está pendente para esta pessoa;
// a tela só mostra e manda o "Li e aceito". Não trava nada.
export type LegalDocumentId = 'restaurant_terms' | 'privacy_policy' | 'affiliate_terms';
export type PendingDocument = { document: LegalDocumentId; version: string; date: string; url: string };
type Fetcher = (input: string, init?: RequestInit) => Promise<Response>;

const SENTENCE: Record<LegalDocumentId, string> = {
  restaurant_terms: 'Os Termos de Uso mudaram',
  privacy_policy: 'A Política de Privacidade mudou',
  affiliate_terms: 'Os Termos do Programa de Afiliados mudaram',
};
export const NAME: Record<LegalDocumentId, string> = { restaurant_terms: 'Termos de Uso', privacy_policy: 'Política de Privacidade', affiliate_terms: 'Termos do Programa de Afiliados' };
export const ACCEPT_FAILED = 'Não foi possível registrar o aceite. Tente de novo.';

export const noticeLine = (item: PendingDocument) => `${SENTENCE[item.document]} (versão ${item.version}, de ${item.date}).`;

/** Só entra o que tem a forma esperada e um endereço https: nada vindo da rede vira link sem conferência. */
const valid = (item: any): item is PendingDocument => !!item && item.document in SENTENCE && typeof item.version === 'string' && typeof item.date === 'string' && typeof item.url === 'string' && /^https:\/\//.test(item.url);

export async function loadPending(fetcher: Fetcher, base = '/api'): Promise<PendingDocument[]> {
  try {
    const response = await fetcher(`${base}/legal/pending`, { cache: 'no-store' });
    if (!response.ok) return [];
    const body = await response.json() as { pending?: unknown };
    return Array.isArray(body.pending) ? body.pending.filter(valid) : [];
  } catch { return []; }
}

export async function acceptPending(fetcher: Fetcher, pending: PendingDocument[], base = '/api'): Promise<{ pending: PendingDocument[]; error: string | null }> {
  try {
    const response = await fetcher(`${base}/legal/accept`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ documents: pending.map(item => item.document) }) });
    if (response.ok) return { pending: [], error: null };
  } catch { /* cai no erro abaixo */ }
  return { pending, error: ACCEPT_FAILED };
}
