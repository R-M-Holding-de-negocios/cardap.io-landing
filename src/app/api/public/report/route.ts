import { platformApi } from '@/lib/platform-api';

// LANC-T1: denúncia sem conta; vira chamado em Atendimento, no admin.
// Fechada em mycardap.io até o lançamento (lib/prelaunch.ts): falta definir quem responde e publicar a Privacidade nova.
export function POST(request: Request) {
  return platformApi(request, '/api/public/report');
}
