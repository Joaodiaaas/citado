import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { buscarContaPorSenha, buscarTokenPorEmail, buscarTokenPorWhatsapp } from "../../../lib/redis";

function hashSenha(senha: string) {
  const secret = process.env.NEXTAUTH_SECRET ?? "citado-secret";
  return createHash("sha256").update(senha + secret).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const { contato, senha } = await req.json() as { contato?: string; senha?: string };
    if (!contato?.trim()) {
      return NextResponse.json({ erro: "Digite seu WhatsApp." }, { status: 400 });
    }

    const ct = contato.trim();
    let token: string | null = null;

    if (ct.includes("@")) {
      // e-mail: busca direta (sem senha por enquanto)
      token = await buscarTokenPorEmail(ct);
    } else if (senha?.trim()) {
      // WhatsApp + senha: autenticação completa
      token = await buscarContaPorSenha(ct, hashSenha(senha.trim()));
      if (!token) {
        return NextResponse.json(
          { erro: "WhatsApp ou senha incorretos." },
          { status: 401 },
        );
      }
    } else {
      // WhatsApp sem senha: fallback para lookup simples
      token = await buscarTokenPorWhatsapp(ct);
    }

    if (!token) {
      return NextResponse.json(
        { erro: "Não encontramos nenhum relatório para esse contato." },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true, token });
  } catch (err) {
    console.error("Erro ao fazer login:", err);
    return NextResponse.json({ erro: "Erro interno. Tente de novo." }, { status: 500 });
  }
}
