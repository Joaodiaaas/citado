// scripts/diagnostico.ts
// Roda um diagnóstico completo: gera perguntas, consulta a OpenAI em cada uma,
// detecta citações e salva tudo no Upstash.
//
// Como usar:
//   npx tsx scripts/diagnostico.ts --negocio "Clínica Sorriso" --cidade "Lagoa Santa" --categoria "dentista"

import { randomBytes } from "node:crypto";
import { perguntarOpenAI, type Local } from "../lib/openai";
import { foiCitado } from "../lib/citacao";
import { gerarPerguntas, type Negocio } from "../lib/perguntas";
import { salvarDiagnostico, type Diagnostico, type ResultadoPergunta } from "../lib/redis";
import { DOLAR_EM_REAIS } from "../lib/precos";

// ---- Lê os argumentos do terminal ----
function arg(nome: string): string {
  const idx = process.argv.indexOf(`--${nome}`);
  if (idx === -1 || !process.argv[idx + 1]) {
    throw new Error(`Argumento --${nome} é obrigatório.\nExemplo: npx tsx scripts/diagnostico.ts --negocio "Clínica Sorriso" --cidade "Lagoa Santa" --categoria "dentista"`);
  }
  return process.argv[idx + 1];
}

const negocio: Negocio = {
  nome: arg("negocio"),
  cidade: arg("cidade"),
  categoria: arg("categoria"),
};

const local: Local = { cidade: negocio.cidade, estado: "Minas Gerais" };
const perguntas = gerarPerguntas(negocio);

// ---- Estimativa de custo antes de rodar ----
const CUSTO_POR_PERGUNTA_USD = 0.015; // estimativa conservadora
const totalUsd = perguntas.length * CUSTO_POR_PERGUNTA_USD;
const totalReais = totalUsd * DOLAR_EM_REAIS;

console.log(`\n🏷️  Negócio: ${negocio.nome}`);
console.log(`📍 Cidade: ${negocio.cidade} | Categoria: ${negocio.categoria}`);
console.log(`❓ Perguntas geradas: ${perguntas.length}`);
console.log(`💰 Custo estimado: US$ ${totalUsd.toFixed(2)} ≈ R$ ${totalReais.toFixed(2)}`);
console.log(`\nPressione Ctrl+C para cancelar ou aguarde 5 segundos...\n`);

await new Promise((r) => setTimeout(r, 5000));

// ---- Roda cada pergunta ----
const resultados: ResultadoPergunta[] = [];
let totalDolares = 0;

for (let i = 0; i < perguntas.length; i++) {
  const pergunta = perguntas[i];
  console.log(`[${i + 1}/${perguntas.length}] ${pergunta}`);

  try {
    const { resumo } = await perguntarOpenAI(pergunta, local);
    const citado = foiCitado(resumo.texto, negocio.nome);
    totalDolares += resumo.custo.dolares;

    resultados.push({
      pergunta,
      citado,
      posicao: null,
      concorrentes: [],
      fontes: resumo.fontes,
      custo: resumo.custo,
    });

    console.log(`   ${citado ? "✅ citado" : "❌ não citado"} — R$ ${resumo.custo.reais.toFixed(2)}`);
  } catch (erro) {
    console.error(`   ❌ Erro: ${erro instanceof Error ? erro.message : erro}`);
  }
}

// ---- Salva no Upstash ----
const diagnostico: Diagnostico = {
  id: Date.now().toString(),
  token: randomBytes(16).toString("hex"), // 32 chars, impossível de adivinhar
  negocio: negocio.nome,
  cidade: negocio.cidade,
  categoria: negocio.categoria,
  resultados,
  criadoEm: new Date().toISOString(),
};

await salvarDiagnostico(diagnostico);

// ---- Resumo final ----
const citados = resultados.filter((r) => r.citado).length;
const porcentagem = Math.round((citados / resultados.length) * 100);
const custoFinal = (totalDolares * DOLAR_EM_REAIS).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

console.log(`\n${"═".repeat(60)}`);
console.log(`📊 RESULTADO: ${negocio.nome}`);
console.log(`   Citado em ${citados} de ${resultados.length} perguntas (${porcentagem}%)`);
console.log(`   Custo total: ${custoFinal}`);
console.log(`   Salvo no Upstash ✅`);
console.log(`${"═".repeat(60)}\n`);
console.log(`🔗 LINK DO RELATÓRIO:`);
console.log(`   http://localhost:3000/r/${diagnostico.token}\n`);
