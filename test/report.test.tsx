// LANC-T1: denúncia sem conta em /denunciar.
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import ReportForm, { REPORT_KINDS, ReportDone, reportProblem } from '@/app/denunciar/ReportForm';
import ReportPage from '@/app/denunciar/page';
import LandingFooter from '@/components/landing/LandingFooter';
import { PRELAUNCH, prelaunchGate } from '@/lib/prelaunch';

it('pede motivo e relato; e-mail é opcional, mas precisa ser válido', () => {
  expect(reportProblem('', 'Texto longo o bastante', '')).toBe('Escolha o motivo da denúncia.');
  expect(reportProblem('other', 'curto', '')).toContain('pelo menos 10 letras');
  expect(reportProblem('other', 'Texto longo o bastante', 'x')).toContain('Confira o e-mail');
  expect(reportProblem('minor', 'Texto longo o bastante', '')).toBe('');
});
it('mostra todos os motivos, o telefone de emergência e o protocolo', () => {
  const html = renderToStaticMarkup(<ReportForm />);
  for (const [id] of REPORT_KINDS) expect(html).toContain(`value="${id}"`);
  expect(html).toContain('ligue 190');
  expect(renderToStaticMarkup(<ReportDone protocol="TKT-1" />)).toContain('TKT-1');
});
it('vindo da loja ou da mesa, o restaurante já chega preenchido e pode ser trocado', async () => {
  const open = async (restaurante?: string | string[]) => renderToStaticMarkup(await ReportPage({ searchParams: Promise.resolve({ restaurante }) }));
  expect(await open('Casa & Cia')).toContain('value="Casa &amp; Cia"');
  expect(await open('x'.repeat(300))).toContain(`value="${'x'.repeat(120)}"`);
  expect(await open(['a', 'b'])).toContain('value="a"');
  expect(await open()).toContain('name="restaurant"');
});
it('no endereço público fica fechada, sem link, até o lançamento', () => {
  expect(prelaunchGate('mycardap.io', '/denunciar')).toMatchObject({ status: 307 });
  expect(prelaunchGate('mycardap.io', '/api/public/report')).toEqual({ status: 404 });
  expect(prelaunchGate('hml.mycardap.io', '/denunciar')).toBeNull();
  expect(prelaunchGate('mycardap.io', '/api/public/invite')).toEqual({ status: 404 });
  expect(renderToStaticMarkup(<LandingFooter />).includes('href="/denunciar"')).toBe(!PRELAUNCH);
});
