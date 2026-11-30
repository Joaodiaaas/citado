// lib/citacao.ts
// Funções puras de análise — não acessam a internet, não custam nada.

function normalizar(s: string): string {
  // Remove acentos e coloca tudo em minúscula para comparar sem erro.
  // "Clínica" e "clinica" viram a mesma coisa.
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[.,\-_]/g, " ")
    .toLowerCase();
}

export function foiCitado(texto: string, nomeDoNegocio: string): boolean {
  return normalizar(texto).includes(normalizar(nomeDoNegocio));
}
