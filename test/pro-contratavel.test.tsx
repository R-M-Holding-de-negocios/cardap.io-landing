// Plano Pro contratável no site (decisão do João em 03/12/2026, que reabre a decisão 5 de 25/11):
// o site só vai ao ar quando o Pro estiver pronto, então ele é um plano normal, R$ 149 por mês.
// A lista de espera (componente e rota) fica no código, sem uso, para o próximo plano "em breve".
import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { waitlistPayload } from '@/components/public/ProWaitlist';

describe('Pro contratável no site', () => {
  it('o cadastro mostra o Pro escolhível, e o link /cadastro?plan=pro já abre nele', () => {
    const form = readFileSync('src/app/cadastro/RegistrationForm.tsx', 'utf8');
    expect(form).toContain("requestedPlan==='basic'||requestedPlan==='pro'?requestedPlan:'essential'");
    expect(form).toContain("name:'Pro',price:'R$ 149'");
    expect(form).not.toContain('comingSoon:true');
  });
  it('a página inicial leva o Pro ao cadastro, sem lista de espera', () => {
    const page = readFileSync('src/app/page.tsx', 'utf8');
    expect(page).toContain("action: 'Continuar com o Pro'");
    expect(page).not.toContain('ProWaitlist');
    expect(page).not.toContain('comingSoon');
  });
  // D-T7 do repositório Anfc-Cardapios: o Pro cita o cardápio online — agora como coisa contratada.
  it('o Pro cita o cardápio online com entrega e retirada', () => {
    expect(readFileSync('src/app/page.tsx', 'utf8')).toContain('Cardápio online próprio, com entrega e retirada');
    expect(readFileSync('src/app/cadastro/RegistrationForm.tsx', 'utf8')).toContain("description:'Atendimento, delivery próprio e gestão do restaurante.'");
  });
  // Guardado para quem já deixou o e-mail na lista de espera do Pro: a rota continua de pé.
  it('a lista de espera continua funcionando, mesmo fora da página', () => {
    expect(waitlistPayload({ name: ' Ana ', email: ' ana@ex.com ', restaurantName: '', message: ' oi ' })).toEqual({ name: 'Ana', email: 'ana@ex.com', message: 'oi' });
    expect(existsSync('src/app/api/public/pro-waitlist/route.ts')).toBe(true);
    expect(readFileSync('src/app/api/public/pro-waitlist/route.ts', 'utf8')).toContain("platformApi(request, '/api/public/pro-waitlist')");
  });
});
