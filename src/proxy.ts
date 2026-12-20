// CSP com nonce no site (tarefa F2-T9 do repositório Anfc-Cardapios).
// Spec: Anfc-Cardapios/docs/superpowers/specs/2026-12-04-csp-nonce-design.md.
// Em Next 16 este arquivo se chama `proxy.ts` (o antigo `middleware.ts` está obsoleto) e roda no
// Node. Ele existe para sortear um nonce por resposta e servir a CSP com ele, para
// script embutido injetado numa página não conseguir rodar. O Next lê o nonce do cabeçalho
// `Content-Security-Policy` da requisição e marca sozinho os scripts dele.
import { NextResponse, type NextRequest } from 'next/server';
import { prelaunchGate } from '@/lib/prelaunch';
import { contentSecurityPolicy } from '@/lib/security-headers.mjs';

/** 16 bytes de aleatório do sistema: nonce tem de ser imprevisível, senão não protege nada. */
function sortearNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString('base64');
}

export function proxy(request: NextRequest): NextResponse {
  // Antes de tudo, inclusive do atalho de prefetch: no endereço público só passa o que está aberto.
  const gate = prelaunchGate(request.headers.get('host'), request.nextUrl.pathname);
  if (gate) return 'location' in gate ? NextResponse.redirect(gate.status === 308 ? gate.location + request.nextUrl.search : gate.location, gate.status) : new NextResponse('Página não encontrada', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  // Prefetch do next/link não é documento; a documentação do Next recomenda deixar de fora.
  if (request.headers.has('next-router-prefetch') || request.headers.get('purpose') === 'prefetch') return NextResponse.next();

  const nonce = sortearNonce();
  const politica = contentSecurityPolicy({ development: process.env.NODE_ENV === 'development', nonce });

  const cabecalhosDaPagina = new Headers(request.headers);
  cabecalhosDaPagina.set('x-nonce', nonce);
  // É daqui que o Next tira o nonce para marcar os scripts da página.
  cabecalhosDaPagina.set('Content-Security-Policy', politica);

  const resposta = NextResponse.next({ request: { headers: cabecalhosDaPagina } });
  resposta.headers.set('Content-Security-Policy', politica);
  return resposta;
}

export const config = {
  matcher: [
    {
      // Fora: subrecurso, onde CSP não protege nada.
      source: '/((?!_next/static|_next/image|favicon.ico|icon.png).*)',
    },
  ],
};
