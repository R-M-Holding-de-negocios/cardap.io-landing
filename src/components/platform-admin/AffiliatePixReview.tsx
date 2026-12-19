import type { PixState } from '@/components/partner/PartnerPixKey';
import { dateTimeText } from '@/lib/platform-admin-lists';

// LANC-T1: troca de chave feita pelo afiliado. Nenhum repasse sai enquanto a equipe não confere.
export default function AffiliatePixReview({ pix, onConfirm }: { pix?: PixState | null; onConfirm: () => void }) {
  if (!pix?.pending) return null;
  return <div role="note" className="space-y-2 rounded-xl border border-red-300 p-4">
    <h3 className="font-black">Chave Pix trocada em {dateTimeText(pix.changedAt)}</h3>
    <p className="text-sm">Chave nova: {pix.masked} ({pix.type}). Confira no banco se o titular é o próprio afiliado, com o mesmo CPF ou CNPJ do cadastro. Até lá, nenhum repasse dele pode ser pago.</p>
    <button type="button" onClick={onConfirm} className="min-h-11 rounded-full bg-action px-4 font-bold text-white">Conferi o titular</button>
  </div>;
}
