import { platformApi } from '@/lib/platform-api';
import { PRELAUNCH, PUBLIC_ORIGIN } from '@/lib/prelaunch';

// Lista de espera do lançamento: vira chamado em Atendimento, no admin.
export function POST(request: Request) {
  return platformApi(request, '/api/public/waitlist', PRELAUNCH ? [PUBLIC_ORIGIN] : []);
}
