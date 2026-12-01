// Consulta de CEP e CNPJ no cadastro (spec Anfc-Cardapios/docs/superpowers/specs/2026-12-01-cep-cnpj-design.md).
// Só repassa formatos fechados, para a rota não virar passagem para outros caminhos da API.
import { platformApi } from '@/lib/platform-api';

const FORMAT: Record<string, RegExp> = { cep: /^\d{8}$/, cnpj: /^\d{14}$/ };

export async function GET(request: Request, { params }: { params: Promise<{ kind: string; value: string }> }) {
  const { kind, value } = await params;
  if (!Object.hasOwn(FORMAT, kind) || !FORMAT[kind].test(value)) return Response.json({ success: false, error: { code: 'NOT_FOUND', message: 'Rota não encontrada' } }, { status: 404, headers: { 'cache-control': 'no-store' } });
  return platformApi(request, `/api/auth/register/lookup/${kind}/${value}`);
}
