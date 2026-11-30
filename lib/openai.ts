// lib/openai.ts
// Tudo o que conversa com a API da OpenAI fica aqui.
//
// Duas funções, de propósito separadas:
//   perguntarOpenAI()     → vai pela internet, GASTA dinheiro, devolve a resposta.
//   lerRespostaOpenAI()   → não gasta nada: só lê o JSON que voltou e tira o
//                           que importa (texto, citações, fontes, custo).
// Separar "buscar" de "ler" deixa você testar a leitura de graça (npm run exemplo).

import OpenAI from "openai";
import { config } from "./config";
import { custoOpenAI, type Custo, type Uso } from "./precos";

export type Local = {
  cidade: string; // ex.: "Lagoa Santa"
  estado: string; // ex.: "Minas Gerais"
};

// O "resumo" que o resto do Citado vai usar. Repare que é igual para
// qualquer IA: quando chegarmos no Gemini, ele devolverá este mesmo formato.
export type RespostaIA = {
  provedor: "openai";
  modelo: string;
  pergunta: string;
  texto: string;
  citacoes: { titulo: string; url: string }[]; // links que aparecem NA resposta
  fontes: string[]; // todas as páginas que a IA consultou (lista maior)
  buscasFeitas: string[]; // o que a IA digitou no "Google" dela
  numeroDeBuscas: number;
  completa: boolean; // false se a resposta foi cortada no meio
  uso: Uso;
  custo: Custo;
};

// O cliente é criado só uma vez e só quando for usado.
let cliente: OpenAI | null = null;
function pegarCliente(): OpenAI {
  cliente ??= new OpenAI({ apiKey: config.openaiApiKey() });
  return cliente;
}

export async function perguntarOpenAI(
  pergunta: string,
  local: Local,
): Promise<{ resumo: RespostaIA; bruto: OpenAI.Responses.Response }> {
  const modelo = config.openaiModelo();

  const resposta = await pegarCliente().responses.create({
    model: modelo,

    // A pergunta vai PURA, como um cliente digitaria. Nada de "cite a
    // Clínica X". Queremos medir o que a IA responde sozinha.
    input: pergunta,

    tools: [
      {
        type: "web_search",
        // MUITO importante: sem isto a OpenAI finge que a pessoa está nos
        // Estados Unidos, e "melhor dentista perto de mim" sai errado.
        user_location: {
          type: "approximate",
          country: "BR",
          city: local.cidade,
          region: local.estado,
          timezone: "America/Sao_Paulo",
        },
      },
    ],

    // Pede a lista completa de páginas consultadas (não só as citadas).
    include: ["web_search_call.action.sources"],

    // Freios de custo:
    max_tool_calls: config.openaiMaxBuscas(), // no máximo N buscas
    max_output_tokens: 4000, // resposta + raciocínio não passam disso
    reasoning: { effort: "low" }, // pensa pouco = gasta menos tokens de saída

    // Não guardar a conversa nos servidores da OpenAI. Não precisamos,
    // e é um bom hábito de privacidade (LGPD) desde o começo.
    store: false,
  });

  return { resumo: lerRespostaOpenAI(resposta, pergunta, modelo), bruto: resposta };
}

// Lê o JSON da resposta. Não acessa a internet e não gasta nada.
export function lerRespostaOpenAI(
  resposta: OpenAI.Responses.Response,
  pergunta: string,
  modelo: string,
): RespostaIA {
  let texto = "";
  const citacoes = new Map<string, { titulo: string; url: string }>();
  const fontes = new Set<string>();
  const buscasFeitas: string[] = [];
  let numeroDeBuscas = 0;

  // "output" é uma LISTA de itens, em ordem. Pode vir assim:
  //   [ web_search_call, web_search_call, message ]
  // Cada item tem um "type" que diz o que ele é.
  for (const item of resposta.output) {
    if (item.type === "web_search_call") {
      // Só ações do tipo "search" são buscas cobradas. "open_page" e
      // "find_in_page" são a IA lendo uma página que já achou.
      if (item.action.type === "search") {
        numeroDeBuscas++;
        const consultas = item.action.queries ?? (item.action.query ? [item.action.query] : []);
        buscasFeitas.push(...consultas);
        for (const fonte of item.action.sources ?? []) fontes.add(fonte.url);
      }
    }

    if (item.type === "message") {
      for (const parte of item.content) {
        if (parte.type !== "output_text") continue;
        texto += parte.text;
        for (const anotacao of parte.annotations) {
          if (anotacao.type === "url_citation") {
            // Map com a URL como chave = sem citações repetidas.
            citacoes.set(anotacao.url, { titulo: anotacao.title, url: anotacao.url });
          }
        }
      }
    }
  }

  const uso: Uso = {
    tokensEntrada: resposta.usage?.input_tokens ?? 0,
    tokensEmCache: resposta.usage?.input_tokens_details?.cached_tokens ?? 0,
    tokensSaida: resposta.usage?.output_tokens ?? 0,
  };

  return {
    provedor: "openai",
    modelo,
    pergunta,
    texto: texto.trim(),
    citacoes: [...citacoes.values()],
    fontes: [...fontes],
    buscasFeitas,
    numeroDeBuscas,
    completa: resposta.status === "completed",
    uso,
    custo: custoOpenAI(modelo, uso, numeroDeBuscas),
  };
}
