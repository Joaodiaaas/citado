import { notFound } from "next/navigation";
import { buscarPorToken } from "../../../lib/redis";
import RelatorioClient from "./RelatorioClient";

export const dynamic = "force-dynamic";

export default async function Relatorio({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const d = await buscarPorToken(token);
  if (!d) notFound();
  return <RelatorioClient diagnostico={d} />;
}
