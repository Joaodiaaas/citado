import { NextRequest, NextResponse } from "next/server";
import { buscarTokenPorEmail, buscarTokenPorWhatsapp } from "../../../lib/redis";

export async function POST(req: NextRequest) {
  try {
    const { contato } = await req.json() as { contato?: string };
    if (!contato?.trim()) {
      return NextResponse.json({ erro: "Digite seu WhatsApp ou e-mail." }, { status: 400 });
    }

    const ct = contato.trim();
    const token = ct.includes("@")
      ? await buscarTokenPorEmail(ct)
      : await buscarTokenPorWhatsapp(ct);

    if (!token) {
      return NextResponse.json(
        { erro: "Não encontramos nenhum relatório para esse contato. Verifique o número ou peça um diagnóstico grátis." },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true, token });
  } catch (err) {
    console.error("Erro ao buscar relatório:", err);
    return NextResponse.json({ erro: "Erro interno. Tente de novo." }, { status: 500 });
  }
}
