import { platformApi } from '@/lib/platform-api';
import { inviteTokenFrom } from '@/lib/waitlist-invite';

// Dados do convite para preencher o cadastro.
export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const token = inviteTokenFrom((await params).token);
  if (!token) return Response.json({ error: 'Convite inválido ou já usado' }, { status: 404 });
  return platformApi(request, `/api/public/invite/${token}`);
}
