// CSP com nonce no site (tarefa F2-T9 do repositório Anfc-Cardapios).
// Spec: Anfc-Cardapios/docs/superpowers/specs/2026-12-04-csp-nonce-design.md.
// Em Next 16 este arquivo se chama `proxy.ts` (o antigo `middleware.ts` está obsoleto) e roda no
// Node. Ele existe por um motivo só: sortear um nonce por resposta e servir a CSP com ele, para
// script embutido injetado numa página não conseguir rodar. O Next lê o nonce do cabeçalho
// `Content-Security-Policy` da requisição e marca sozinho os scripts dele.
import { NextResponse, type NextRequest } from 'next/server';
import { contentSecurityPolicy } from '@/lib/security-headers.mjs';

/** 16 bytes de aleatório do sistema: nonce tem de ser imprevisível, senão não protege nada. */
function sortearNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString('base64');
}

export function proxy(request: NextRequest): NextResponse {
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
      // Prefetch do next/link não é documento; a documentação do Next recomenda deixar de fora.
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
