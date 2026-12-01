// app/api/solicitar/route.ts
// Recebe o formulário da página inicial e salva como solicitação pendente.
// Roda no servidor — as chaves do Upstash nunca chegam ao navegador.

import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { salvarSolicitacao } from "../../../lib/redis";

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

    await salvarSolicitacao({
      id: randomBytes(8).toString("hex"),
      negocio: negocio.trim(),
      cidade: cidade.trim(),
      categoria: categoria.trim(),
      contato: contato.trim(),
      criadaEm: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao salvar solicitação:", err);
    return NextResponse.json({ erro: "Erro interno. Tente de novo." }, { status: 500 });
  }
}
