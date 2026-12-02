import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import {
  buscarPorToken,
  buscarTokenPorWhatsapp,
  buscarTokenPorEmail,
  criarContaComSenha,
  criarContaComEmail,
} from "../../../lib/redis";

function hashSenha(senha: string) {
  const secret = process.env.NEXTAUTH_SECRET ?? "citado-secret";
  return createHash("sha256").update(senha + secret).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const { contato, whatsapp, email, senha, token: tokenExplicito } = await req.json() as {
      contato?: string; whatsapp?: string; email?: string; senha?: string; token?: string;
    };

    // Aceita contato genérico OU campos separados (retrocompat)
    const contatoFinal = contato?.trim() || whatsapp?.trim() || email?.trim();
    if (!contatoFinal || !senha?.trim()) {
      return NextResponse.json({ erro: "Preencha todos os campos." }, { status: 400 });
    }
    if (senha.trim().length < 4) {
      return NextResponse.json({ erro: "A senha precisa ter pelo menos 4 caracteres." }, { status: 400 });
    }

    // Descobre o token: explícito (vindo do relatório) ou pelo contato
    let tokenFinal = tokenExplicito?.trim() ?? null;
    const isEmail = contatoFinal.includes("@");

    if (!tokenFinal) {
      tokenFinal = isEmail
        ? await buscarTokenPorEmail(contatoFinal)
        : await buscarTokenPorWhatsapp(contatoFinal);
    }

    if (!tokenFinal) {
      return NextResponse.json(
        { erro: "Não encontramos nenhum relatório para esse contato. Peça seu diagnóstico grátis primeiro." },
        { status: 404 },
      );
    }

    const relatorio = await buscarPorToken(tokenFinal);
    if (!relatorio) {
      return NextResponse.json({ erro: "Relatório não encontrado." }, { status: 404 });
    }

    const hash = hashSenha(senha.trim());
    if (isEmail) {
      await criarContaComEmail(contatoFinal, hash, tokenFinal);
    } else {
      await criarContaComSenha(contatoFinal, hash, tokenFinal);
    }

    return NextResponse.json({ ok: true, token: tokenFinal });
  } catch (err) {
    console.error("Erro ao criar conta:", err);
    return NextResponse.json({ erro: "Erro interno. Tente de novo." }, { status: 500 });
  }
}
