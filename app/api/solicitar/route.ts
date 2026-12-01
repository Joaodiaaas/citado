// app/api/solicitar/route.ts
// Recebe o formulário, cria um relatório pendente no Redis e devolve o token.
// O cliente é redirecionado para /r/[token] imediatamente.

import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { salvarSolicitacao, criarPendente, vincularEmail } from "../../../lib/redis";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      negocio?: string;
      cidade?: string;
      categoria?: string;
      contato?: string;
    };

    const { negocio, cidade, categoria, contato } = body;
    if (!negocio?.trim() || !cidade?.trim() || !categoria?.trim() || !contato?.trim()) {
      return NextResponse.json({ erro: "Preencha todos os campos." }, { status: 400 });
    }

    const n = negocio.trim(), c = cidade.trim(), cat = categoria.trim();

    // Cria o relatório pendente e obtém o token único
    const token = await criarPendente(n, c, cat);

    // Se o contato for e-mail, vincula ao token para recuperação via Google login
    if (contato.includes("@")) {
      await vincularEmail(contato.trim(), token);
    }

    // Salva também a solicitação para a fila de João
    await salvarSolicitacao({
      id: randomBytes(8).toString("hex"),
      negocio: n, cidade: c, categoria: cat,
      contato: contato.trim(),
      criadaEm: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, token });
  } catch (err) {
    console.error("Erro ao salvar solicitação:", err);
    return NextResponse.json({ erro: "Erro interno. Tente de novo." }, { status: 500 });
  }
}
