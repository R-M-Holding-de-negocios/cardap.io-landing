import { notFound, redirect } from 'next/navigation';
import { inviteTokenFrom } from '@/lib/waitlist-invite';

// Link do convite pessoal: abre o cadastro já preenchido com os dados da lista de espera.
export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const token = inviteTokenFrom((await params).token);
  if (!token) notFound();
  redirect(`/cadastro?convite=${token}`);
}
