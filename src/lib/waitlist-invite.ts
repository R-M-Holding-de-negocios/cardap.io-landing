// Convite pessoal da lista de espera. Spec: Anfc-Cardapios/docs/superpowers/specs/2026-12-17-convite-e-definir-afiliado-design.md
export const inviteTokenFrom = (value: unknown): string => typeof value === 'string' && /^[A-Za-z0-9_-]{40,64}$/.test(value) ? value : '';
export const inviteLink = (origin: string, token: string) => `${origin.replace(/\/$/, '')}/convite/${token}`;
export function inviteMessage(name: string, link: string): string {
  const first = name.trim().split(/\s+/)[0] || '';
  return `Oi${first ? `, ${first}` : ''}! O cardap.io abriu. Seu cadastro já está quase pronto: ${link}\nÉ só escolher a senha e o plano.`;
}
export const whatsappInviteUrl = (whatsapp: string, text: string) => `https://wa.me/55${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
