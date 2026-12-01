// lib/perguntas.ts
// Gera as perguntas que um cliente real faria ao ChatGPT sobre um negócio local.
// Custo zero — só monta texto.

export type Negocio = {
  nome: string;
  cidade: string;
  categoria: string; // ex.: "dentista", "pizzaria", "advogado"
};

export type CategoriaPergunta = "geral" | "preço" | "horário" | "bairro" | "convênio" | "serviço";

export type Pergunta = {
  texto: string;
  categoria: CategoriaPergunta;
};

export function gerarPerguntas(negocio: Negocio): Pergunta[] {
  const { categoria: c, cidade: ci } = negocio;
  return [
    // Geral
    { texto: `melhor ${c} em ${ci}`,                                     categoria: "geral" },
    { texto: `${c} bem avaliado em ${ci} MG`,                            categoria: "geral" },
    { texto: `${c} recomendado em ${ci}`,                                categoria: "geral" },
    // Preço
    { texto: `${c} barato em ${ci}`,                                     categoria: "preço" },
    { texto: `${c} com bom custo-benefício em ${ci}`,                   categoria: "preço" },
    { texto: `${c} que parcela o tratamento em ${ci}`,                   categoria: "preço" },
    // Horário
    { texto: `${c} aberto aos sábados em ${ci}`,                        categoria: "horário" },
    { texto: `${c} que atende à noite em ${ci}`,                        categoria: "horário" },
    { texto: `${c} de urgência em ${ci}`,                               categoria: "horário" },
    { texto: `${c} aberto no domingo em ${ci}`,                         categoria: "horário" },
    // Bairro
    { texto: `${c} no centro de ${ci}`,                                 categoria: "bairro" },
    { texto: `${c} perto da rodoviária de ${ci}`,                       categoria: "bairro" },
    // Convênio
    { texto: `${c} que aceita Unimed em ${ci}`,                         categoria: "convênio" },
    { texto: `${c} que aceita Bradesco Saúde em ${ci}`,                 categoria: "convênio" },
    { texto: `${c} particular sem convênio em ${ci}`,                   categoria: "convênio" },
    // Serviço (específico para dentista; futuro: parametrizar por categoria)
    { texto: `ortodontista em ${ci}`,                                    categoria: "serviço" },
    { texto: `${c} para implante dentário em ${ci}`,                    categoria: "serviço" },
    { texto: `clareamento dental em ${ci}`,                             categoria: "serviço" },
    { texto: `${c} para tratamento de canal em ${ci}`,                  categoria: "serviço" },
    { texto: `${c} para criança em ${ci}`,                              categoria: "serviço" },
  ];
}
