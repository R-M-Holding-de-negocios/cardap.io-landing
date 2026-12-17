import { platformApi } from '@/lib/platform-api';
import { affiliatePathAllowed } from '@/lib/affiliate-paths';
import { PRELAUNCH, PUBLIC_ORIGIN } from '@/lib/prelaunch';

async function handle(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (!affiliatePathAllowed(request.method, path)) return Response.json({ error: 'Rota não encontrada' }, { status: 404 });
  return platformApi(request, `/api/affiliates/${path.join('/')}`, PRELAUNCH ? [PUBLIC_ORIGIN] : []);
}

export const GET = handle;
export const POST = handle;
