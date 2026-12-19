const button = 'min-h-11 rounded-full border border-outline px-3';

// LANC-T1: a decisão sobre a indicação pode ser refeita (recurso ou documento novo), sempre com motivo.
export default function ReferralReview({ id, reviewStatus, onChoose }: { id: string; reviewStatus: string; onChoose: (path: string, label: string) => void }) {
  const decided = reviewStatus !== 'pending';
  return <div className="flex flex-wrap gap-2">
    {reviewStatus !== 'approved' && <button type="button" onClick={() => onChoose(`referrals/${id}/approve`, 'Aprovar indicação')} className={button}>{decided ? 'Rever e aprovar' : 'Aprovar indicação'}</button>}
    {reviewStatus !== 'rejected' && <button type="button" onClick={() => onChoose(`referrals/${id}/reject`, 'Rejeitar indicação')} className={button}>{decided ? 'Rever e rejeitar' : 'Rejeitar'}</button>}
  </div>;
}
