import { platformApi } from '@/lib/platform-api';
import { PRELAUNCH, PUBLIC_ORIGIN } from '@/lib/prelaunch';

// LANC-T1: denúncia sem conta; vira chamado em Atendimento, no admin.
// Aberta em mycardap.io desde 19/12/2026, com a Privacidade 0.17 no ar; respondem João e Rikelme.
export function POST(request: Request) {
  return platformApi(request, '/api/public/report', PRELAUNCH ? [PUBLIC_ORIGIN] : []);
}
