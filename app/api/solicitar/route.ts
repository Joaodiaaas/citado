// app/api/solicitar/route.ts
import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { salvarSolicitacao, criarPendente, vincularEmail, vincularWhatsapp } from "../../../lib/redis";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      negocio?: string; cidade?: string; categoria?: string; contato?: string;
    };

    const { negocio, cidade, categoria, contato } = body;
    if (!negocio?.trim() || !cidade?.trim() || !categoria?.trim() || !contato?.trim()) {
      return NextResponse.json({ erro: "Preencha todos os campos." }, { status: 400 });
    }

    const n = negocio.trim(), c = cidade.trim(), cat = categoria.trim(), ct = contato.trim();
    const token = await criarPendente(n, c, cat);

    // Vincula contato ao token para o cliente encontrar pelo /login
    if (ct.includes("@")) {
      await vincularEmail(ct, token);
    } else {
      await vincularWhatsapp(ct, token);
    }

    await salvarSolicitacao({
      id: randomBytes(8).toString("hex"),
      token,
      negocio: n, cidade: c, categoria: cat,
      contato: ct,
      criadaEm: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, token });
  } catch (err) {
    console.error("Erro ao salvar solicitação:", err);
    return NextResponse.json({ erro: "Erro interno. Tente de novo." }, { status: 500 });
  }
}
