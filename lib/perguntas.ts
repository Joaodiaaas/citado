// lib/perguntas.ts
// Gera as perguntas que um cliente real faria ao ChatGPT sobre um negócio local.
// Não acessa a internet — só monta texto. Custo zero.

export type Negocio = {
  nome: string;
  cidade: string;
  categoria: string; // ex.: "dentista", "pizzaria", "advogado"
};

// Variações de pergunta para cobrir como as pessoas realmente digitam.
// Cada template recebe a categoria e a cidade e devolve uma pergunta pronta.
const TEMPLATES = [
  (c: string, ci: string) => `qual o melhor ${c} em ${ci}?`,
  (c: string, ci: string) => `qual ${c} você recomenda em ${ci}?`,
  (c: string, ci: string) => `onde encontrar um bom ${c} em ${ci}?`,
  (c: string, ci: string) => `me indica um ${c} de confiança em ${ci}`,
  (c: string, ci: string) => `${c} bem avaliado em ${ci}`,
  (c: string, ci: string) => `quais são os melhores ${c}s em ${ci}?`,
  (c: string, ci: string) => `${c} em ${ci} - qual escolher?`,
  (c: string, ci: string) => `preciso de um ${c} em ${ci}, qual você indica?`,
  (c: string, ci: string) => `melhores ${c}s de ${ci} MG`,
  (c: string, ci: string) => `${c} com boa reputação em ${ci}`,
];

export function gerarPerguntas(negocio: Negocio): string[] {
  return TEMPLATES.map((t) => t(negocio.categoria, negocio.cidade));
}
