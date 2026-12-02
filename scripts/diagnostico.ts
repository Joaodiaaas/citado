// scripts/diagnostico.ts
// Roda um diagnóstico completo ou curto, salva no Upstash.
//
// Modos:
//   --modo completo  (padrão) → 20 perguntas × 2 repetições
//   --modo curto              → 5 perguntas × 1 repetição, 2 buscas por chamada
//
// Usar o token do pedido do cliente (de listar-pedidos):
//   npm run diagnostico -- --negocio "X" --cidade "Y" --categoria "Z" --token TOKEN
//
// Forçar se já existe diagnóstico para este negócio+cidade:
//   npm run diagnostico -- ... --forcar

import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline";
import { perguntarOpenAI, type Local } from "../lib/openai";
import { foiCitado, posicaoNaResposta, extrairTrecho, extrairConcorrentes, calcularNota } from "../lib/citacao";
import { gerarPerguntas, gerarPerguntasCurtas, type Negocio } from "../lib/perguntas";
import {
  salvarDiagnostico,
  buscarPorToken,
  buscarTokenPorNomeCidade,
  registrarGasto,
  buscarGastoMes,
  buscarOrcamento,
  type Diagnostico,
  type ResultadoPergunta,
} from "../lib/redis";
import { DOLAR_EM_REAIS } from "../lib/precos";

// ── Helpers de argumento ──────────────────────────────────────────────────────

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

function argFlag(nome: string): boolean {
  return process.argv.includes(`--${nome}`);
}

function perguntar(pergunta: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(pergunta, (resp) => {
      rl.close();
      resolve(resp.trim().toLowerCase());
    });
  });
}

// ── Parâmetros ────────────────────────────────────────────────────────────────

const negocio: Negocio = {
  nome: arg("negocio"),
  cidade: arg("cidade"),
  categoria: arg("categoria"),
};
const local: Local = { cidade: negocio.cidade, estado: "Minas Gerais" };
const modo = argOpcional("modo", "completo") as "curto" | "completo";
const forcar = argFlag("forcar");
const tokenExistente = argOpcional("token", "");

// Modo curto: 5 perguntas × 1 repetição, 2 buscas por chamada
// Modo completo: 20 perguntas × 2 repetições (padrão)
const perguntas = modo === "curto" ? gerarPerguntasCurtas(negocio) : gerarPerguntas(negocio);
const repeticoes = modo === "curto" ? 1 : Math.max(1, parseInt(argOpcional("repeticoes", "2")));

// OPENAI_MAX_BUSCAS limita quantas pesquisas na web por chamada (reduz custo)
if (modo === "curto") process.env.OPENAI_MAX_BUSCAS = "2";

const totalRuns = perguntas.length * repeticoes;
const custoUsd = totalRuns * 0.01;
const custoReais = custoUsd * DOLAR_EM_REAIS;

// ── Checagem de duplicata ─────────────────────────────────────────────────────

const tokenExistentePorNome = await buscarTokenPorNomeCidade(negocio.nome, negocio.cidade);
if (tokenExistentePorNome && !forcar) {
  const diag = await buscarPorToken(tokenExistentePorNome);
  if (diag) {
    console.log(`\n⚠️  Já existe diagnóstico para "${negocio.nome}" em "${negocio.cidade}":`);
    console.log(`   Status: ${diag.status ?? "desconhecido"} · Nota: ${diag.nota}/100`);
    console.log(`   Link: https://citado-nu.vercel.app/r/${tokenExistentePorNome}\n`);
    console.log(`   Para rodar mesmo assim, adicione --forcar ao comando.\n`);
    process.exit(0);
  }
}

// ── Verificação de orçamento ──────────────────────────────────────────────────

const gastoAtual = await buscarGastoMes();
const orcamento = await buscarOrcamento();
const restante = orcamento - gastoAtual;

if (restante < custoUsd) {
  console.log(`\n🚫 Orçamento insuficiente para este mês.`);
  console.log(`   Gasto do mês:  US$ ${gastoAtual.toFixed(2)} / US$ ${orcamento.toFixed(2)}`);
  console.log(`   Restante:      US$ ${restante.toFixed(2)}`);
  console.log(`   Este diagnóstico custa: US$ ${custoUsd.toFixed(2)}\n`);
  console.log(`   Para aumentar o orçamento: edite o valor "orcamento:prospeccao" no Upstash.\n`);
  process.exit(1);
}

// ── Resumo antes do s/n ───────────────────────────────────────────────────────

console.log(`\n🏷️  Negócio: ${negocio.nome}`);
console.log(`📍 ${negocio.cidade} · ${negocio.categoria}`);
console.log(`📋 Modo: ${modo === "curto" ? "CURTO (5 perguntas)" : "COMPLETO (20 perguntas)"}`);
console.log(`❓ ${perguntas.length} perguntas × ${repeticoes} rep = ${totalRuns} chamadas`);
console.log(`💰 Custo estimado: US$ ${custoUsd.toFixed(2)} ≈ R$ ${custoReais.toFixed(2)}`);
console.log(`📊 Orçamento do mês: US$ ${gastoAtual.toFixed(2)} gasto de US$ ${orcamento.toFixed(2)} (restam US$ ${restante.toFixed(2)})\n`);

const resposta = await perguntar("Continuar? [s/n] ");
if (resposta !== "s" && resposta !== "sim") {
  console.log("Cancelado.");
  process.exit(0);
}

console.log();

// ── Loop principal ────────────────────────────────────────────────────────────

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

      // Aviso se o custo está descontrolando (mais que 2× a estimativa)
      if (totalDolares > custoUsd * 2) {
        console.log(`\n⚠️  Custo real (US$ ${totalDolares.toFixed(2)}) está mais que 2× o estimado. Parando.\n`);
        break;
      }
    } catch (erro) {
      console.error(`   ❌ Erro: ${erro instanceof Error ? erro.message : erro}`);
    }
  }
  // Sair do loop externo também se ultrapassou 2×
  if (totalDolares > custoUsd * 2) break;
}

// ── Salvar e registrar gasto ──────────────────────────────────────────────────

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
  modo,
  nota,
  resultados,
  criadoEm: new Date().toISOString(),
};

await salvarDiagnostico(diagnostico);
await registrarGasto(totalDolares);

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
