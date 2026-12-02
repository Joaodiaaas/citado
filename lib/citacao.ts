// lib/citacao.ts
// Funções puras de análise — não acessam a internet, não custam nada.

// Remove acentos e coloca em minúsculas para comparar sem erro.
function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[.,\-_]/g, " ")
    .toLowerCase();
}

// Verifica se uma string é uma palavra isolada (não parte de outra palavra).
// Ex.: "sorriso" não deve casar em "sorriso bonito" quando o nome é "Clínica Sorriso",
// mas "clínica sorriso" sim.
function contemComoFrase(haystack: string, needle: string): boolean {
  if (needle.trim().length === 0) return false;
  const h = normalizar(haystack);
  const n = normalizar(needle);
  const idx = h.indexOf(n);
  if (idx === -1) return false;
  // Verifica se o caractere antes e depois é um separador (não letra nem dígito)
  const antes = idx === 0 || !/[a-z0-9]/.test(h[idx - 1]);
  const depois = idx + n.length >= h.length || !/[a-z0-9]/.test(h[idx + n.length]);
  return antes && depois;
}

export function foiCitado(texto: string, nomeDoNegocio: string): boolean {
  // Nome curto (1 palavra) precisa de borda de palavra para evitar falso positivo.
  // Ex.: "Sorriso" não casa em "sorriso bonito", mas casa em "Clínica Sorriso bem..."
  return contemComoFrase(texto, nomeDoNegocio);
}

// Retorna a posição (1 = primeiro) em que o negócio aparece na lista de resposta.
// A maioria das respostas da IA usa listas numeradas: "1. **Nome**" ou "1. Nome:"
export function posicaoNaResposta(texto: string, nomeDoNegocio: string): number | null {
  if (!foiCitado(texto, nomeDoNegocio)) return null;

  // Tenta extrair itens de lista numerada
  const itensDeLista = [...texto.matchAll(/^\s*(\d+)[.)]\s+(.+)/gm)].map((m) => ({
    num: parseInt(m[1]),
    texto: m[2],
  }));

  if (itensDeLista.length > 0) {
    const encontrado = itensDeLista.find((item) => contemComoFrase(item.texto, nomeDoNegocio));
    if (encontrado) return encontrado.num;
  }

  // Fallback: aparece no texto mas não em lista numerada → assume posição 1
  return 1;
}

// Retorna um trecho curto (~120 chars) de onde o negócio é citado.
export function extrairTrecho(texto: string, nomeDoNegocio: string): string | null {
  const h = normalizar(texto);
  const n = normalizar(nomeDoNegocio);
  const idx = h.indexOf(n);
  if (idx === -1) return null;

  // Volta ao início da linha ou 60 chars antes
  const inicio = Math.max(0, texto.lastIndexOf("\n", idx - 1) + 1, idx - 60);
  const fim = Math.min(texto.length, idx + nomeDoNegocio.length + 60);
  let trecho = texto.slice(inicio, fim).trim();

  // Remove markdown pesado
  trecho = trecho.replace(/\*\*/g, "").replace(/\n/g, " ").trim();
  if (inicio > 0) trecho = "…" + trecho;
  if (fim < texto.length) trecho = trecho + "…";
  return trecho;
}

// Extrai nomes de concorrentes: nomes em negrito (**Nome**) que não são o cliente.
export function extrairConcorrentes(texto: string, nomeDoNegocio: string): string[] {
  const nomesEmNegrito = [...texto.matchAll(/\*\*([^*]{3,60})\*\*/g)].map((m) => m[1].trim());
  const nomeNorm = normalizar(nomeDoNegocio);

  return [
    ...new Set(
      nomesEmNegrito.filter((n) => {
        if (contemComoFrase(n, nomeDoNegocio)) return false; // é o próprio cliente
        if (normalizar(n).includes(nomeNorm)) return false;  // variação do cliente
        if (n.length < 3) return false;
        if (/^R\$/.test(n)) return false;                   // preço (R$ 632/mês)
        if (/\/mês|\/ano|\/h\b/.test(n)) return false;      // período de preço
        if (n.endsWith(":")) return false;                   // cabeçalho de lista
        if (n.split(/\s+/).length > 7) return false;        // frase longa demais
        if (!/^[A-ZÁÉÍÓÚÂÊÎÔÛÃÕÇ]/.test(n)) return false;  // não começa com maiúscula
        return true;
      })
    ),
  ].slice(0, 5);
}

// Calcula a nota 0–100 com base em citações e posições.
// Fórmula: cada run vale 0–1 ponto. Posição 1 = 1.0, 2 = 0.8, 3 = 0.6, 4 = 0.4, 5+ = 0.2, não citado = 0.
// Nota = (soma dos pontos / total de runs) × 100
export function calcularNota(resultados: { citado: boolean; posicao: number | null }[]): number {
  if (resultados.length === 0) return 0;
  const pontoPorPosicao = (p: number | null): number => {
    if (p === null) return 0;
    if (p === 1) return 1.0;
    if (p === 2) return 0.8;
    if (p === 3) return 0.6;
    if (p === 4) return 0.4;
    return 0.2; // posição 5+
  };
  const soma = resultados.reduce((acc, r) => acc + pontoPorPosicao(r.citado ? r.posicao : null), 0);
  return Math.round((soma / resultados.length) * 100);
}
