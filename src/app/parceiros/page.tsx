import PartnerProgram from '@/components/public/PartnerProgram';
import PartnersClosed from '@/components/public/PartnersClosed';
import { AFFILIATES_OPEN } from '@/lib/affiliate-program';

export default function ParceirosPage() {
  return AFFILIATES_OPEN ? <PartnerProgram /> : <PartnersClosed />;
}
