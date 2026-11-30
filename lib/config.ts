// lib/config.ts
// Lê as configurações e os segredos do arquivo .env.local.
//
// Por que um arquivo só para isso? Para que o resto do código nunca precise
// saber DE ONDE vem a chave. Hoje vem do .env.local; na Vercel (Semana 3)
// virá das "Environment Variables" do painel. Só este arquivo muda.

import { existsSync } from "node:fs";

// process.loadEnvFile é do próprio Node (20.12+): lê o arquivo e coloca cada
// linha NOME=valor dentro de process.env.NOME. O Next.js faz isso sozinho.
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

// Pega uma variável obrigatória. Se faltar, para tudo com uma mensagem clara,
// em vez de deixar a API devolver um erro confuso lá na frente.
function obrigatoria(nome: string): string {
  const valor = process.env[nome]?.trim();
  if (!valor) {
    throw new Error(
      `Faltou a variável ${nome}.\n` +
        `Copie o arquivo .env.example para .env.local e preencha ${nome}.`,
    );
  }
  return valor;
}

// Funções (e não valores fixos) para que a chave só seja exigida quando
// alguém realmente for chamar a API. O modo --exemplo roda sem chave.
export const config = {
  openaiApiKey: () => obrigatoria("OPENAI_API_KEY"),
  openaiModelo: () => process.env.OPENAI_MODEL?.trim() || "gpt-6-luna",
  // "|| 3": se a linha estiver vazia ou com lixo, Number() dá 0 ou NaN, e
  // 0 buscas desligaria a busca na web sem você perceber. Então caímos no 3.
  openaiMaxBuscas: () => Number(process.env.OPENAI_MAX_BUSCAS) || 3,
  upstashUrl: () => obrigatoria("UPSTASH_REDIS_REST_URL"),
  upstashToken: () => obrigatoria("UPSTASH_REDIS_REST_TOKEN"),
};
