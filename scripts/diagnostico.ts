// scripts/diagnostico.ts
// Roda um diagnóstico completo: 20 perguntas × N repetições, salva no Upstash.
//
// Como usar (pedido do site — use o token que listar-pedidos mostra):
//   npm run diagnostico -- --negocio "Clínica X" --cidade "Lagoa Santa" --categoria "dentista" --token TOKEN
//
// Sem --token gera um token novo (útil para diagnósticos próprios de teste):
//   npm run diagnostico -- --negocio "Clínica X" --cidade "Lagoa Santa" --categoria "dentista"

import { randomBytes } from "node:crypto";
import { perguntarOpenAI, type Local } from "../lib/openai";
import { foiCitado, posicaoNaResposta, extrairTrecho, extrairConcorrentes, calcularNota } from "../lib/citacao";
import { gerarPerguntas, type Negocio } from "../lib/perguntas";
import { salvarDiagnostico, type Diagnostico, type ResultadoPergunta } from "../lib/redis";
import { DOLAR_EM_REAIS } from "../lib/precos";

function arg(nome: string): string {
  const idx = process.argv.indexOf(`--${nome}`);
  if (idx === -1 || !process.argv[idx + 1]) {
    throw new Error(
      `Argumento --${nome} é obrigatório.\nExemplo: npm run diagnostico -- --negocio "Clínica X" --cidade "Lagoa Santa" --categoria "dentista"`,
    );
  }
  return process.argv[idx + 1];
}

function argOpcional(nome: string, padrao: string): string {
  const idx = process.argv.indexOf(`--${nome}`);
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : padrao;
}

const negocio: Negocio = {
  nome: arg("negocio"),
  cidade: arg("cidade"),
  categoria: arg("categoria"),
};
const local: Local = { cidade: negocio.cidade, estado: "Minas Gerais" };
const repeticoes = Math.max(1, parseInt(argOpcional("repeticoes", "2")));
// Se --token for passado, usa o token do pedido existente (cliente já está esperando em /r/TOKEN).
// Sem --token, gera um novo (diagnóstico avulso/de teste).
const tokenExistente = argOpcional("token", "");

const perguntas = gerarPerguntas(negocio);
const totalRuns = perguntas.length * repeticoes;

// Custo estimado (US$ 0,01 por pergunta com busca)
const custoUsd = totalRuns * 0.01;
const custoReais = custoUsd * DOLAR_EM_REAIS;

console.log(`\n🏷️  Negócio: ${negocio.nome}`);
console.log(`📍 ${negocio.cidade} · ${negocio.categoria}`);
console.log(`❓ ${perguntas.length} perguntas × ${repeticoes} repetições = ${totalRuns} chamadas`);
console.log(`💰 Custo estimado: US$ ${custoUsd.toFixed(2)} ≈ R$ ${custoReais.toFixed(2)}`);
console.log(`\nPressione Ctrl+C para cancelar ou aguarde 5 segundos...\n`);
await new Promise((r) => setTimeout(r, 5000));

const resultados: ResultadoPergunta[] = [];
let totalDolares = 0;
let run = 0;

for (let rep = 1; rep <= repeticoes; rep++) {
  for (const pergunta of perguntas) {
    run++;
    console.log(`[${run}/${totalRuns}] rep ${rep} · ${pergunta.categoria} · ${pergunta.texto}`);

    try {
      const { resumo } = await perguntarOpenAI(pergunta.texto, local);
      const citado = foiCitado(resumo.texto, negocio.nome);
      const posicao = posicaoNaResposta(resumo.texto, negocio.nome);
      const trecho = extrairTrecho(resumo.texto, negocio.nome);
      const concorrentes = extrairConcorrentes(resumo.texto, negocio.nome);
      totalDolares += resumo.custo.dolares;

      resultados.push({
        pergunta: pergunta.texto,
        categoria: pergunta.categoria,
        repeticao: rep,
        citado,
        posicao,
        trechoEncontrado: trecho,
        concorrentes,
        fontes: resumo.fontes,
        custo: resumo.custo,
      });

      const posStr = posicao ? ` (pos. ${posicao})` : "";
      console.log(`   ${citado ? `✅ citado${posStr}` : "❌ não citado"} — R$ ${resumo.custo.reais.toFixed(2)}`);
      if (concorrentes.length > 0) console.log(`   concorrentes: ${concorrentes.join(", ")}`);
    } catch (erro) {
      console.error(`   ❌ Erro: ${erro instanceof Error ? erro.message : erro}`);
    }
  }
}

const nota = calcularNota(resultados);
const citados = resultados.filter((r) => r.citado).length;
const custoFinal = (totalDolares * DOLAR_EM_REAIS).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const tokenFinal = tokenExistente || randomBytes(16).toString("hex");

const diagnostico: Diagnostico = {
  id: Date.now().toString(),
  token: tokenFinal,
  negocio: negocio.nome,
  cidade: negocio.cidade,
  categoria: negocio.categoria,
  status: "pronto",
  nota,
  resultados,
  criadoEm: new Date().toISOString(),
};

await salvarDiagnostico(diagnostico);

console.log(`\n${"═".repeat(60)}`);
console.log(`📊 RESULTADO: ${negocio.nome}`);
console.log(`   Nota: ${nota}/100`);
console.log(`   Citado em ${citados} de ${totalRuns} perguntas (${Math.round((citados / totalRuns) * 100)}%)`);
console.log(`   Custo total: ${custoFinal}`);
console.log(`   Salvo no Upstash ✅`);
console.log(`${"═".repeat(60)}\n`);
console.log(`🔗 LINK DO RELATÓRIO (mande para o cliente):`);
console.log(`   https://citado-nu.vercel.app/r/${diagnostico.token}\n`);
if (tokenExistente) {
  console.log(`   ✅ Relatório vinculado ao pedido existente — cliente já pode ver em /r/${tokenFinal}\n`);
} else {
  console.log(`   ⚠️  Token gerado agora (diagnóstico avulso). Para vincular a um pedido do site, use --token TOKEN.\n`);
}
