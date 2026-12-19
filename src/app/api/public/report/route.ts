import { platformApi } from '@/lib/platform-api';
import { PRELAUNCH, PUBLIC_ORIGIN } from '@/lib/prelaunch';

// LANC-T1: denúncia sem conta; vira chamado em Atendimento, no admin.
export function POST(request: Request) {
  return platformApi(request, '/api/public/report', PRELAUNCH ? [PUBLIC_ORIGIN] : []);
}
