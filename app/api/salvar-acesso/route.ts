import { NextRequest, NextResponse } from "next/server";
import { buscarPorToken, vincularEmail, vincularWhatsapp } from "../../../lib/redis";

export async function POST(req: NextRequest) {
  try {
    const { contato, token } = await req.json() as { contato?: string; token?: string };
    if (!contato?.trim() || !token?.trim()) {
      return NextResponse.json({ erro: "Dados incompletos." }, { status: 400 });
    }

    const relatorio = await buscarPorToken(token.trim());
    if (!relatorio) {
      return NextResponse.json({ erro: "Relatório não encontrado." }, { status: 404 });
    }

    const ct = contato.trim();
    if (ct.includes("@")) {
      await vincularEmail(ct, token.trim());
    } else {
      await vincularWhatsapp(ct, token.trim());
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao salvar acesso:", err);
    return NextResponse.json({ erro: "Erro interno. Tente de novo." }, { status: 500 });
  }
}
