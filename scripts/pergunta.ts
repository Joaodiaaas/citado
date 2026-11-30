// scripts/pergunta.ts
// Semana 1: manda UMA pergunta para a API da OpenAI (com busca na web) e
// mostra o que voltou: texto, links citados, fontes, tokens e custo.
//
// Como usar:
//   npm run exemplo                                   → resposta fictícia, custo ZERO
//   npm run pergunta                                  → pergunta padrão, GASTA ~R$ 0,10
//   npm run pergunta -- "qual a melhor pizzaria em Lagoa Santa?"
//
// O "--" depois de "npm run pergunta" diz ao npm: "o que vem depois é para o
// script, não para você".

import { mkdir, readFile, writeFile } from "node:fs/promises";
import OpenAI from "openai";
import { lerRespostaOpenAI, perguntarOpenAI, type Local, type RespostaIA } from "../lib/openai";
import { foiCitado } from "../lib/citacao";
import { DOLAR_EM_REAIS } from "../lib/precos";

// ---- Configuração deste teste (exercício 4: mude a cidade) ----
const LOCAL: Local = { cidade: "Lagoa Santa", estado: "Minas Gerais" };
const PERGUNTA_PADRAO = "Qual o melhor dentista em Lagoa Santa, MG?";

// process.argv = lista com tudo que foi digitado no terminal.
// [0] é o node, [1] é este arquivo, do [2] em diante são os seus argumentos.
const argumentos = process.argv.slice(2);
const modoExemplo = argumentos.includes("--exemplo");
const idxNegocio = argumentos.indexOf("--negocio");
const nomeNegocio = idxNegocio !== -1 ? argumentos[idxNegocio + 1] : null;
const pergunta = argumentos
  .filter((a, i) => a !== "--exemplo" && a !== "--negocio" && argumentos[i - 1] !== "--negocio")
  .join(" ") || PERGUNTA_PADRAO;

try {
  let resumo: RespostaIA;
  let bruto: unknown;

  if (modoExemplo) {
    console.log("\n🧪 MODO EXEMPLO: resposta FICTÍCIA salva no projeto. Nenhuma chamada à API, custo zero.\n");
    const arquivo = await readFile("exemplos/resposta-openai-exemplo.json", "utf8");
    bruto = JSON.parse(arquivo); // texto → objeto JavaScript
    resumo = lerRespostaOpenAI(bruto as OpenAI.Responses.Response, PERGUNTA_PADRAO, "gpt-6-luna");
  } else {
    console.log(`\n❓ Pergunta: ${pergunta}`);
    console.log(`📍 Local simulado: ${LOCAL.cidade} (${LOCAL.estado})`);
    console.log("⏳ Perguntando à OpenAI com busca na web (leva de 5 a 30 segundos)...\n");
    ({ resumo, bruto } = await perguntarOpenAI(pergunta, LOCAL));
  }

  mostrar(resumo, nomeNegocio);

  // Salva tudo em saidas/ para você abrir e estudar o JSON com calma.
  await mkdir("saidas", { recursive: true });
  const carimbo = new Date().toISOString().replace(/[:.]/g, "-");
  const caminho = `saidas/${carimbo}-openai${modoExemplo ? "-exemplo" : ""}.json`;
  // JSON.stringify(objeto, null, 2) = objeto → texto, com 2 espaços de recuo.
  await writeFile(caminho, JSON.stringify({ resumo, bruto }, null, 2));
  console.log(`💾 Resposta completa salva em ${caminho}\n`);
} catch (erro) {
  explicarErro(erro);
  process.exitCode = 1; // avisa o terminal que deu errado
}

function mostrar(r: RespostaIA, nomeNegocio: string | null) {
  const linha = "─".repeat(60);
  console.log(linha);
  console.log(r.texto);
  console.log(linha);

  if (nomeNegocio) {
    const citado = foiCitado(r.texto, nomeNegocio);
    console.log(`\n🏷️  "${nomeNegocio}" foi citado? ${citado ? "✅ SIM" : "❌ NÃO"}`);
  }

  if (!r.completa) {
    console.log("⚠️  A resposta veio INCOMPLETA (cortada pelo limite de tokens).");
  }

  console.log(`\n🔗 Links citados na resposta (${r.citacoes.length}):`);
  r.citacoes.forEach((c, i) => console.log(`  ${i + 1}. ${c.titulo}\n     ${c.url}`));

  console.log(`\n🔎 Buscas que a IA fez (${r.numeroDeBuscas}):`);
  r.buscasFeitas.forEach((b) => console.log(`  • "${b}"`));
  console.log(`📚 Páginas consultadas no total: ${r.fontes.length}`);

  const { uso, custo } = r;
  console.log(`\n🧮 Tokens: ${uso.tokensEntrada} de entrada (${uso.tokensEmCache} em cache), ${uso.tokensSaida} de saída`);
  // toLocaleString("pt-BR", ...) formata como o brasileiro lê: R$ 0,12
  const reais = custo.reais.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  console.log(
    `💰 Custo estimado: US$ ${custo.dolares.toFixed(4)} ≈ ${reais} (dólar a R$ ${DOLAR_EM_REAIS})`,
  );
  console.log(
    `   = buscas US$ ${custo.partes.buscas.toFixed(4)}` +
      ` + entrada US$ ${custo.partes.tokensEntrada.toFixed(4)}` +
      ` + saída US$ ${custo.partes.tokensSaida.toFixed(4)}\n`,
  );
}

// Traduz os erros mais comuns da API para português e diz o que fazer.
function explicarErro(erro: unknown) {
  console.error("\n❌ Deu erro.");
  // A ordem importa: erro de conexão também é um tipo de APIError, mas sem código HTTP.
  if (erro instanceof OpenAI.APIConnectionError) {
    console.error("Não consegui falar com a OpenAI. Confira sua internet (ou se algum firewall bloqueia api.openai.com).");
  } else if (erro instanceof OpenAI.APIError) {
    const dicas: Record<number, string> = {
      401: "Chave inválida ou revogada. Confira OPENAI_API_KEY no .env.local (sem espaços nem aspas).",
      403: "A conta ou o projeto não tem permissão para este modelo ou recurso.",
      404: "Modelo não encontrado. Confira OPENAI_MODEL no .env.local.",
      429: "Sem créditos, limite de gasto atingido ou perguntas rápidas demais. Veja Billing e Limits no painel da OpenAI.",
    };
    console.error(`Código HTTP ${erro.status}: ${dicas[erro.status ?? 0] ?? "erro do lado da OpenAI."}`);
    console.error(`Mensagem original: ${erro.message}`);
  } else if (erro instanceof Error) {
    console.error(erro.message);
  } else {
    console.error(erro);
  }
}
