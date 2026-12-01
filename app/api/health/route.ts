import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";

export async function GET() {
  const url   = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return NextResponse.json({ ok: false, erro: "variáveis não definidas", url: !!url, token: !!token });
  }

  try {
    const redis = new Redis({ url: url.trim(), token: token.trim() });
    await redis.ping();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, erro: String(e) });
  }
}
