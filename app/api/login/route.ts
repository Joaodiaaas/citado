import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import {
  buscarContaRaw,
  buscarContaEmailRaw,
  buscarTokenPorEmail,
  buscarTokenPorWhatsapp,
} from "../../../lib/redis";

function hashSenha(senha: string) {
  const secret = process.env.NEXTAUTH_SECRET ?? "citado-secret";
  return createHash("sha256").update(senha + secret).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const { contato, senha } = await req.json() as { contato?: string; senha?: string };
    if (!contato?.trim()) {
      return NextResponse.json({ erro: "Digite seu WhatsApp ou e-mail." }, { status: 400 });
    }

    const ct = contato.trim();
    const temSenha = !!senha?.trim();
    let token: string | null = null;

    if (ct.includes("@")) {
      // ── E-mail ──
      if (temSenha) {
        const conta = await buscarContaEmailRaw(ct);
        if (conta) {
          if (conta.senhaHash !== hashSenha(senha!.trim())) {
            return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
          }
          token = conta.token;
        } else {
          // Nenhuma conta com senha — tenta lookup simples (retrocompatibilidade)
          token = await buscarTokenPorEmail(ct);
        }
      } else {
        token = await buscarTokenPorEmail(ct);
      }
    } else {
      // ── WhatsApp ──
      if (temSenha) {
        const conta = await buscarContaRaw(ct);
        if (!conta) {
          // Verifica se o WhatsApp existe sem conta criada
          const tokenSimples = await buscarTokenPorWhatsapp(ct);
          if (tokenSimples) {
            return NextResponse.json(
              { erro: "Você ainda não criou uma senha. Acesse o link do seu relatório e crie sua senha em 'Minha conta'." },
              { status: 401 },
            );
          }
          return NextResponse.json(
            { erro: "WhatsApp não encontrado. Peça seu diagnóstico grátis primeiro." },
            { status: 404 },
          );
        }
        if (conta.senhaHash !== hashSenha(senha!.trim())) {
          return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
        }
        token = conta.token;
      } else {
        token = await buscarTokenPorWhatsapp(ct);
      }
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
