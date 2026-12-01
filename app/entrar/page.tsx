// Página intermediária chamada após login com Google.
// Verifica se o e-mail tem um relatório vinculado e redireciona.
import { getServerSession } from "next-auth";
import { authOptions } from "../../lib/auth";
import { buscarTokenPorEmail } from "../../lib/redis";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Entrar() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/");
  }

  const token = await buscarTokenPorEmail(session.user.email);
  if (token) {
    redirect(`/r/${token}`);
  }

  // Sem relatório vinculado — volta para a landing com aviso
  redirect("/?sem-relatorio=1");
}
