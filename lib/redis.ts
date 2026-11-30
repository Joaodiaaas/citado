// lib/redis.ts
// Salva e lê diagnósticos no Upstash.
// O resto do código não precisa saber como o banco funciona — só chama estas funções.

import { Redis } from "@upstash/redis";
import { config } from "./config";

export type ResultadoPergunta = {
  pergunta: string;
  citado: boolean;
  posicao: number | null; // null = não citado; 1 = primeiro nome da lista, etc.
  concorrentes: string[]; // outros negócios mencionados na resposta
  custo: { dolares: number; reais: number };
};

export type Diagnostico = {
  id: string;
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
  // Chave no formato "diagnostico:TIMESTAMP:NEGOCIO" para ficar fácil de listar.
  const chave = `diagnostico:${d.criadoEm}:${d.negocio}`;
  await redis().set(chave, d);
}

export async function buscarDiagnosticos(negocio: string): Promise<Diagnostico[]> {
  // Busca todas as chaves que pertencem a este negócio.
  const chaves = await redis().keys(`diagnostico:*:${negocio}`);
  if (chaves.length === 0) return [];
  const resultados = await redis().mget<Diagnostico[]>(...chaves);
  return resultados.filter((r): r is Diagnostico => r !== null);
}
