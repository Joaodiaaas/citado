// lib/redis.ts
// Salva e lê diagnósticos no Upstash.
// O resto do código não precisa saber como o banco funciona — só chama estas funções.

import { Redis } from "@upstash/redis";
import { config } from "./config";

export type ResultadoPergunta = {
  pergunta: string;
  citado: boolean;
  posicao: number | null;
  concorrentes: string[];
  fontes: string[]; // URLs que a IA consultou nesta pergunta
  custo: { dolares: number; reais: number };
};

export type Diagnostico = {
  id: string;
  token: string; // token aleatório para o link de compartilhamento
  negocio: string;
  cidade: string;
  categoria: string;
  resultados: ResultadoPergunta[];
  criadoEm: string; // ISO 8601
};

let cliente: Redis | null = null;
function redis(): Redis {
  cliente ??= new Redis({ url: config.upstashUrl(), token: config.upstashToken() });
  return cliente;
}

export async function salvarDiagnostico(d: Diagnostico): Promise<void> {
  const chave = `diagnostico:${d.criadoEm}:${d.negocio}`;
  // Salva por chave interna E por token para o link de compartilhamento.
  await Promise.all([
    redis().set(chave, d),
    redis().set(`relatorio:${d.token}`, d),
  ]);
}

export async function buscarPorToken(token: string): Promise<Diagnostico | null> {
  return redis().get<Diagnostico>(`relatorio:${token}`);
}

export async function buscarDiagnosticos(negocio: string): Promise<Diagnostico[]> {
  // Busca todas as chaves que pertencem a este negócio.
  const chaves = await redis().keys(`diagnostico:*:${negocio}`);
  if (chaves.length === 0) return [];
  const resultados = await redis().mget<Diagnostico[]>(...chaves);
  return resultados.filter((r): r is Diagnostico => r !== null);
}
