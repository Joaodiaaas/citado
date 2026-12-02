// lib/perguntas.ts
// Gera perguntas que um cliente real faria ao ChatGPT sobre um negócio local.
// Custo zero — só monta texto, não chama API.

export type Negocio = {
  nome: string;
  cidade: string;
  categoria: string;
};

export type CategoriaPergunta = "geral" | "preço" | "horário" | "bairro" | "específico" | "serviço";

export type Pergunta = {
  texto: string;
  categoria: CategoriaPergunta;
};

// ── Grupos de categoria ───────────────────────────────────────────────────────
// Cada grupo compartilha o mesmo estilo de perguntas variáveis.

type Grupo = "saude" | "alimentacao" | "beleza" | "academia" | "automotivo" | "juridico" | "contabil" | "farmacia" | "pet" | "escola" | "outros";

const GRUPO_DE: Record<string, Grupo> = {
  "dentista":           "saude",
  "médico":             "saude",
  "psicólogo":          "saude",
  "advogado":           "juridico",
  "contador":           "contabil",
  "restaurante":        "alimentacao",
  "pizzaria":           "alimentacao",
  "lanchonete":         "alimentacao",
  "padaria":            "alimentacao",
  "cafeteria":          "alimentacao",
  "academia":           "academia",
  "salão de beleza":    "beleza",
  "barbearia":          "beleza",
  "clínica estética":   "beleza",
  "mecânico":           "automotivo",
  "elétrica automotiva":"automotivo",
  "oficina":            "automotivo",
  "farmácia":           "farmacia",
  "pet shop":           "pet",
  "escola":             "escola",
};

// ── Templates das questões variáveis por grupo ────────────────────────────────
// preco3    = 3ª pergunta de preço (substitui "parcela o tratamento" genérico)
// horario3  = 3ª pergunta de horário (substitui "urgência" genérico)
// especificos = 3 perguntas da 4ª categoria (convênio / delivery / etc.)

type TemplateGrupo = {
  preco3: (c: string, ci: string) => string;
  horario3: (c: string, ci: string) => string;
  especificos: Array<(c: string, ci: string) => string>;
};

const GRUPOS: Record<Grupo, TemplateGrupo> = {
  saude: {
    preco3:   (c, ci) => `${c} que parcela o tratamento em ${ci}`,
    horario3: (c, ci) => `${c} que atende emergência em ${ci}`,
    especificos: [
      (c, ci) => `${c} que aceita Unimed em ${ci}`,
      (c, ci) => `${c} que aceita Bradesco Saúde em ${ci}`,
      (c, ci) => `${c} particular sem convênio em ${ci}`,
    ],
  },

  alimentacao: {
    preco3:   (c, ci) => `${c} com delivery em ${ci}`,
    horario3: (_c, ci) => `restaurante aberto agora em ${ci}`,
    especificos: [
      (c, ci) => `${c} que entrega em domicílio em ${ci}`,
      (c, ci) => `${c} com opção vegetariana em ${ci}`,
      (c, ci) => `${c} para família com criança em ${ci}`,
    ],
  },

  beleza: {
    preco3:   (c, ci) => `${c} com promoção em ${ci}`,
    horario3: (c, ci) => `${c} que atende sem hora marcada em ${ci}`,
    especificos: [
      (c, ci) => `${c} com agendamento online em ${ci}`,
      (c, ci) => `${c} que atende homem e mulher em ${ci}`,
      (c, ci) => `${c} com boa avaliação no Google em ${ci}`,
    ],
  },

  academia: {
    preco3:   (_c, ci) => `academia com mensalidade acessível em ${ci}`,
    horario3: (_c, ci) => `academia aberta 24 horas em ${ci}`,
    especificos: [
      (_c, ci) => `academia com personal trainer em ${ci}`,
      (_c, ci) => `academia feminina em ${ci}`,
      (_c, ci) => `academia com aulas coletivas em ${ci}`,
    ],
  },

  automotivo: {
    preco3:   (c, ci) => `${c} que faz orçamento grátis em ${ci}`,
    horario3: (c, ci) => `${c} de plantão em ${ci}`,
    especificos: [
      (c, ci) => `${c} com garantia de serviço em ${ci}`,
      (c, ci) => `${c} que parcela no cartão em ${ci}`,
      (c, ci) => `${c} confiável e bem avaliado em ${ci}`,
    ],
  },

  juridico: {
    preco3:   (_c, ci) => `advogado com primeira consulta gratuita em ${ci}`,
    horario3: (_c, ci) => `advogado que atende online em ${ci}`,
    especificos: [
      (_c, ci) => `advogado trabalhista em ${ci}`,
      (_c, ci) => `advogado de família e divórcio em ${ci}`,
      (_c, ci) => `advogado criminal em ${ci}`,
    ],
  },

  contabil: {
    preco3:   (_c, ci) => `contador acessível para MEI em ${ci}`,
    horario3: (_c, ci) => `contador que atende online em ${ci}`,
    especificos: [
      (_c, ci) => `contador para MEI em ${ci}`,
      (_c, ci) => `contador para pessoa física IR em ${ci}`,
      (_c, ci) => `contador para abrir empresa em ${ci}`,
    ],
  },

  farmacia: {
    preco3:   (_c, ci) => `farmácia com menor preço em ${ci}`,
    horario3: (_c, ci) => `farmácia 24 horas em ${ci}`,
    especificos: [
      (_c, ci) => `farmácia de manipulação em ${ci}`,
      (_c, ci) => `farmácia com entrega em domicílio em ${ci}`,
      (_c, ci) => `farmácia que aceita convênio em ${ci}`,
    ],
  },

  pet: {
    preco3:   (_c, ci) => `pet shop com banho e tosa acessível em ${ci}`,
    horario3: (_c, ci) => `pet shop com veterinário de plantão em ${ci}`,
    especificos: [
      (_c, ci) => `pet shop com veterinário em ${ci}`,
      (_c, ci) => `hotel para pets em ${ci}`,
      (_c, ci) => `pet shop com entrega de ração em ${ci}`,
    ],
  },

  escola: {
    preco3:   (_c, ci) => `escola particular com mensalidade acessível em ${ci}`,
    horario3: (_c, ci) => `escola com período integral em ${ci}`,
    especificos: [
      (_c, ci) => `escola particular em ${ci}`,
      (_c, ci) => `creche em ${ci}`,
      (_c, ci) => `escola bilíngue em ${ci}`,
    ],
  },

  outros: {
    preco3:   (c, ci) => `${c} com bom preço em ${ci}`,
    horario3: (c, ci) => `${c} com horário estendido em ${ci}`,
    especificos: [
      (c, ci) => `${c} confiável em ${ci}`,
      (c, ci) => `${c} bem avaliado no Google em ${ci}`,
      (c, ci) => `${c} perto do centro de ${ci}`,
    ],
  },
};

// ── 5 perguntas de serviço por categoria ─────────────────────────────────────
// São as mais específicas — usam o nome exato do serviço que o cliente busca.

const SERVICOS: Partial<Record<string, Array<(_ci: string) => string>>> = {
  "dentista": [
    (ci) => `ortodontista em ${ci}`,
    (ci) => `implante dentário em ${ci}`,
    (ci) => `clareamento dental em ${ci}`,
    (ci) => `tratamento de canal em ${ci}`,
    (ci) => `dentista para criança em ${ci}`,
  ],
  "médico": [
    (ci) => `clínica geral em ${ci}`,
    (ci) => `médico pediatra em ${ci}`,
    (ci) => `médico ginecologista em ${ci}`,
    (ci) => `médico que faz exame em ${ci}`,
    (ci) => `clínica com retorno médico em ${ci}`,
  ],
  "psicólogo": [
    (ci) => `psicólogo para ansiedade em ${ci}`,
    (ci) => `terapia online em ${ci}`,
    (ci) => `psicólogo para casal em ${ci}`,
    (ci) => `psicólogo infantil em ${ci}`,
    (ci) => `psicólogo para depressão em ${ci}`,
  ],
  "advogado": [
    (ci) => `advogado para contrato de trabalho em ${ci}`,
    (ci) => `advogado para divórcio em ${ci}`,
    (ci) => `advogado para indenização em ${ci}`,
    (ci) => `advogado empresarial em ${ci}`,
    (ci) => `advogado imobiliário em ${ci}`,
  ],
  "contador": [
    (ci) => `declaração de imposto de renda em ${ci}`,
    (ci) => `abertura de empresa em ${ci}`,
    (ci) => `contabilidade para MEI em ${ci}`,
    (ci) => `folha de pagamento empresa em ${ci}`,
    (ci) => `consultoria contábil em ${ci}`,
  ],
  "restaurante": [
    (ci) => `almoço executivo em ${ci}`,
    (ci) => `marmita entrega em ${ci}`,
    (ci) => `restaurante para almoço em grupo em ${ci}`,
    (ci) => `self-service em ${ci}`,
    (ci) => `restaurante para evento em ${ci}`,
  ],
  "pizzaria": [
    (ci) => `pizza delivery em ${ci}`,
    (ci) => `pizza com borda recheada em ${ci}`,
    (ci) => `pizza para festa em ${ci}`,
    (ci) => `pizza vegana em ${ci}`,
    (ci) => `pizzaria com promoção em ${ci}`,
  ],
  "lanchonete": [
    (ci) => `hambúrguer artesanal em ${ci}`,
    (ci) => `lanche rápido em ${ci}`,
    (ci) => `lanchonete com delivery em ${ci}`,
    (ci) => `açaí em ${ci}`,
    (ci) => `lanche fit em ${ci}`,
  ],
  "padaria": [
    (ci) => `pão artesanal em ${ci}`,
    (ci) => `bolo encomenda em ${ci}`,
    (ci) => `café da manhã em ${ci}`,
    (ci) => `padaria com salgados em ${ci}`,
    (ci) => `padaria que entrega em ${ci}`,
  ],
  "cafeteria": [
    (ci) => `café especial em ${ci}`,
    (ci) => `cafeteria com ambiente para trabalhar em ${ci}`,
    (ci) => `brunch em ${ci}`,
    (ci) => `cafeteria com bolo em ${ci}`,
    (ci) => `café coado em ${ci}`,
  ],
  "academia": [
    (ci) => `musculação em ${ci}`,
    (ci) => `crossfit em ${ci}`,
    (ci) => `pilates em ${ci}`,
    (ci) => `aulas de dança em ${ci}`,
    (ci) => `academia para idosos em ${ci}`,
  ],
  "salão de beleza": [
    (ci) => `corte de cabelo feminino em ${ci}`,
    (ci) => `escova progressiva em ${ci}`,
    (ci) => `coloração de cabelo em ${ci}`,
    (ci) => `manicure e pedicure em ${ci}`,
    (ci) => `extensão de cílios em ${ci}`,
  ],
  "barbearia": [
    (ci) => `corte masculino em ${ci}`,
    (ci) => `barba em ${ci}`,
    (ci) => `design de sobrancelha masculina em ${ci}`,
    (ci) => `barbearia com atendimento VIP em ${ci}`,
    (ci) => `corte infantil masculino em ${ci}`,
  ],
  "clínica estética": [
    (ci) => `botox em ${ci}`,
    (ci) => `depilação a laser em ${ci}`,
    (ci) => `limpeza de pele em ${ci}`,
    (ci) => `drenagem linfática em ${ci}`,
    (ci) => `micropigmentação em ${ci}`,
  ],
  "mecânico": [
    (ci) => `alinhamento e balanceamento em ${ci}`,
    (ci) => `revisão de carro em ${ci}`,
    (ci) => `troca de óleo em ${ci}`,
    (ci) => `reparo de freios em ${ci}`,
    (ci) => `ar condicionado automotivo em ${ci}`,
  ],
  "elétrica automotiva": [
    (ci) => `injeção eletrônica em ${ci}`,
    (ci) => `chave codificada em ${ci}`,
    (ci) => `alarme automotivo em ${ci}`,
    (ci) => `som automotivo em ${ci}`,
    (ci) => `revisão elétrica de carro em ${ci}`,
  ],
  "oficina": [
    (ci) => `funilaria e pintura em ${ci}`,
    (ci) => `troca de pneu em ${ci}`,
    (ci) => `revisão completa em ${ci}`,
    (ci) => `troca de suspensão em ${ci}`,
    (ci) => `conserto de câmbio em ${ci}`,
  ],
  "farmácia": [
    (ci) => `medicamentos genéricos em ${ci}`,
    (ci) => `farmácia de manipulação em ${ci}`,
    (ci) => `dermocosméticos em ${ci}`,
    (ci) => `aferição de pressão grátis em ${ci}`,
    (ci) => `fraldas e produtos para bebê em ${ci}`,
  ],
  "pet shop": [
    (ci) => `banho e tosa em ${ci}`,
    (ci) => `veterinário em ${ci}`,
    (ci) => `hotel para pets em ${ci}`,
    (ci) => `ração premium em ${ci}`,
    (ci) => `vacina em pets em ${ci}`,
  ],
  "escola": [
    (ci) => `escola infantil em ${ci}`,
    (ci) => `ensino fundamental em ${ci}`,
    (ci) => `reforço escolar em ${ci}`,
    (ci) => `escola com transporte em ${ci}`,
    (ci) => `escola com boa infraestrutura em ${ci}`,
  ],
};

// Fallback genérico para categorias não mapeadas
function servicosGenericos(c: string, ci: string): Pergunta[] {
  return [
    { texto: `${c} mais completo em ${ci}`,             categoria: "serviço" },
    { texto: `${c} com atendimento rápido em ${ci}`,    categoria: "serviço" },
    { texto: `${c} para empresas em ${ci}`,             categoria: "serviço" },
    { texto: `${c} com garantia em ${ci}`,              categoria: "serviço" },
    { texto: `${c} premium em ${ci}`,                   categoria: "serviço" },
  ];
}

// ── Função principal ──────────────────────────────────────────────────────────

// Versão curta: 5 perguntas-chave (uma de cada ângulo que mais importa).
export function gerarPerguntasCurtas(negocio: Negocio): Pergunta[] {
  const { categoria: c, cidade: ci } = negocio;
  const catNorm = c.toLowerCase().trim();
  const grupo = GRUPOS[GRUPO_DE[catNorm] ?? "outros"];

  return [
    { texto: `melhor ${c} em ${ci}`,                   categoria: "geral" },
    { texto: `${c} recomendado em ${ci}`,               categoria: "geral" },
    { texto: `${c} com bom custo-benefício em ${ci}`,   categoria: "preço" },
    { texto: grupo.horario3(c, ci),                     categoria: "horário" },
    { texto: `${c} no centro de ${ci}`,                 categoria: "bairro" },
  ];
}

export function gerarPerguntas(negocio: Negocio): Pergunta[] {
  const { categoria: c, cidade: ci } = negocio;
  const catNorm = c.toLowerCase().trim();
  const grupo = GRUPOS[GRUPO_DE[catNorm] ?? "outros"];

  const servFns = SERVICOS[catNorm];
  const pergsServico: Pergunta[] = servFns
    ? servFns.map((fn) => ({ texto: fn(ci), categoria: "serviço" as CategoriaPergunta }))
    : servicosGenericos(c, ci);

  return [
    // Geral (3) — iguais para todos
    { texto: `melhor ${c} em ${ci}`,              categoria: "geral" },
    { texto: `${c} bem avaliado em ${ci} MG`,     categoria: "geral" },
    { texto: `${c} recomendado em ${ci}`,         categoria: "geral" },

    // Preço (3) — 2 genéricos + 1 do grupo
    { texto: `${c} barato em ${ci}`,                       categoria: "preço" },
    { texto: `${c} com bom custo-benefício em ${ci}`,      categoria: "preço" },
    { texto: grupo.preco3(c, ci),                          categoria: "preço" },

    // Horário (4) — 2 genéricos + 1 do grupo + domingo
    { texto: `${c} aberto aos sábados em ${ci}`,           categoria: "horário" },
    { texto: `${c} que atende à noite em ${ci}`,           categoria: "horário" },
    { texto: grupo.horario3(c, ci),                        categoria: "horário" },
    { texto: `${c} aberto no domingo em ${ci}`,            categoria: "horário" },

    // Bairro (2) — iguais para todos
    { texto: `${c} no centro de ${ci}`,                    categoria: "bairro" },
    { texto: `${c} perto da rodoviária de ${ci}`,          categoria: "bairro" },

    // Específico (3) — depende do grupo (convênio, delivery, etc.)
    { texto: grupo.especificos[0](c, ci), categoria: "específico" },
    { texto: grupo.especificos[1](c, ci), categoria: "específico" },
    { texto: grupo.especificos[2](c, ci), categoria: "específico" },

    // Serviço (5) — depende da categoria exata
    ...pergsServico,
  ];
}
