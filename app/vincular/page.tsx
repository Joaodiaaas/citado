// Rota chamada após login Google a partir da página de relatório.
// Lê o token da query string, vincula o e-mail do Google ao token e redireciona.
import { getServerSession } from "next-auth";
import { authOptions } from "../../lib/auth";
import { vincularEmail, buscarPorToken } from "../../lib/redis";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Vincular({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const session = await getServerSession(authOptions);

  if (!session?.user?.email || !token) redirect("/login");

  const relatorio = await buscarPorToken(token);
  if (!relatorio) redirect("/login");

  await vincularEmail(session.user.email, token);
  redirect(`/r/${token}`);
}
