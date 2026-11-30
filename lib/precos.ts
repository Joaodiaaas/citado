// lib/precos.ts
// Tabela de preços e cálculo de custo de cada chamada.
//
// ⚠️ Preços mudam. Conferidos em 30/11/2026 nas páginas oficiais:
//   https://developers.openai.com/api/docs/pricing
//   https://developers.openai.com/api/docs/models/gpt-6-luna
// Quem manda de verdade é o painel de uso da OpenAI (Usage). Este cálculo é
// uma ESTIMATIVA para você aprender de onde vem o custo e não ser surpreendido.

// Preço em US$ por 1 MILHÃO de tokens (processamento "Standard").
// Token ≈ pedaço de palavra. Em português, ~1 token a cada 3 ou 4 letras.
type PrecoModelo = { entrada: number; entradaEmCache: number; saida: number };

export const PRECOS_OPENAI: Record<string, PrecoModelo> = {
  "gpt-6-luna": { entrada: 0.1, entradaEmCache: 0.01, saida: 0.5 },
  "gpt-6.1-terra": { entrada: 1.0, entradaEmCache: 0.05, saida: 5.0 },
};

// Cada BUSCA na web feita pela IA custa à parte: US$ 10 por 1.000 buscas.
// Uma pergunta pode gerar 0, 1, 2 ou mais buscas. A IA decide.
export const PRECO_BUSCA_WEB_OPENAI = 10 / 1000; // US$ 0,01 por busca

// Conservador de propósito: dólar comercial perto de R$ 5,1 em nov/2026,
// mais IOF e a taxa do cartão internacional. Ajuste quando souber o real.
export const DOLAR_EM_REAIS = 5.5;

export type Uso = {
  tokensEntrada: number; // tudo que entrou: sua pergunta + o texto das páginas lidas
  tokensEmCache: number; // parte da entrada que saiu mais barata (repetida)
  tokensSaida: number; // a resposta + o "raciocínio" interno do modelo
};

export type Custo = {
  dolares: number;
  reais: number;
  partes: { tokensEntrada: number; tokensSaida: number; buscas: number };
};

export function custoOpenAI(modelo: string, uso: Uso, numeroDeBuscas: number): Custo {
  const preco = PRECOS_OPENAI[modelo];
  if (!preco) {
    throw new Error(
      `Não sei o preço do modelo "${modelo}". Adicione-o em lib/precos.ts ` +
        `(confira em developers.openai.com/api/docs/pricing).`,
    );
  }

  const UM_MILHAO = 1_000_000;
  const entradaNormal = uso.tokensEntrada - uso.tokensEmCache;

  const tokensEntrada =
    (entradaNormal * preco.entrada + uso.tokensEmCache * preco.entradaEmCache) / UM_MILHAO;
  const tokensSaida = (uso.tokensSaida * preco.saida) / UM_MILHAO;
  const buscas = numeroDeBuscas * PRECO_BUSCA_WEB_OPENAI;

  const dolares = tokensEntrada + tokensSaida + buscas;
  return {
    dolares,
    reais: dolares * DOLAR_EM_REAIS,
    partes: { tokensEntrada, tokensSaida, buscas },
  };
}
