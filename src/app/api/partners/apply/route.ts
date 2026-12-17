import { platformApi } from '@/lib/platform-api';
import { PRELAUNCH, PUBLIC_ORIGIN } from '@/lib/prelaunch';

export function POST(request: Request) {
  return platformApi(request, '/api/partners/apply', PRELAUNCH ? [PUBLIC_ORIGIN] : []);
}
