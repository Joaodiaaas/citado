import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";

function gerarToken(senha: string) {
  const secret = process.env.NEXTAUTH_SECRET ?? "citado-secret";
  return createHash("sha256").update(senha + secret).digest("hex");
}

export async function POST(req: NextRequest) {
  const { senha } = await req.json() as { senha?: string };
  const esperado = process.env.ADMIN_PASSWORD;

  if (!esperado || !senha || senha !== esperado) {
    return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set("citado_admin", gerarToken(esperado), {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 60 * 60 * 8, // 8 horas
    path: "/",
  });
  return res;
}
