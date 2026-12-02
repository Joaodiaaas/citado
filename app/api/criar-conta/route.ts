import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { buscarPorToken, criarContaComSenha } from "../../../lib/redis";

function hashSenha(senha: string) {
  const secret = process.env.NEXTAUTH_SECRET ?? "citado-secret";
  return createHash("sha256").update(senha + secret).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const { whatsapp, senha, token } = await req.json() as {
      whatsapp?: string; senha?: string; token?: string;
    };

    if (!whatsapp?.trim() || !senha?.trim() || !token?.trim()) {
      return NextResponse.json({ erro: "Preencha todos os campos." }, { status: 400 });
    }
    if (senha.trim().length < 4) {
      return NextResponse.json({ erro: "A senha precisa ter pelo menos 4 caracteres." }, { status: 400 });
    }

    const relatorio = await buscarPorToken(token.trim());
    if (!relatorio) {
      return NextResponse.json({ erro: "Relatório não encontrado." }, { status: 404 });
    }

    await criarContaComSenha(whatsapp.trim(), hashSenha(senha.trim()), token.trim());
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao criar conta:", err);
    return NextResponse.json({ erro: "Erro interno. Tente de novo." }, { status: 500 });
  }
}
