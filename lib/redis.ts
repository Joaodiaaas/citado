// lib/redis.ts
// Salva e lê diagnósticos no Upstash.
// O resto do código não precisa saber como o banco funciona — só chama estas funções.

import { Redis } from "@upstash/redis";
import { config } from "./config";

export type ResultadoPergunta = {
  pergunta: string;
  categoria: string;
  repeticao: number;      // 1, 2, 3... — qual repetição desta pergunta
  citado: boolean;
  posicao: number | null; // 1 = primeiro na lista de resposta
  trechoEncontrado: string | null; // trecho curto de onde o negócio aparece
  concorrentes: string[]; // outros negócios mencionados na resposta
  fontes: string[];       // URLs que a IA consultou
  custo: { dolares: number; reais: number };
};

export type Diagnostico = {
  id: string;
  token: string;
  negocio: string;
  cidade: string;
  categoria: string;
  nota: number;           // 0–100 calculada com frequência + posição
  resultados: ResultadoPergunta[];
  criadoEm: string;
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
