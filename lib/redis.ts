// lib/redis.ts
// Salva e lê diagnósticos no Upstash.
// O resto do código não precisa saber como o banco funciona — só chama estas funções.

import { Redis } from "@upstash/redis";
import { config } from "./config";

export type ResultadoPergunta = {
  pergunta: string;
  categoria: string;
  repeticao: number;      // 1, 2, 3... — qual repetição desta pergunta
  citado: boolean;
  posicao: number | null; // 1 = primeiro na lista de resposta
  trechoEncontrado: string | null; // trecho curto de onde o negócio aparece
  concorrentes: string[]; // outros negócios mencionados na resposta
  fontes: string[];       // URLs que a IA consultou
  custo: { dolares: number; reais: number };
};

export type Diagnostico = {
  id: string;
  token: string;
  negocio: string;
  cidade: string;
  categoria: string;
  status?: "aguardando" | "pronto"; // aguardando = análise em andamento
  modo?: "curto" | "completo";      // curto = 5 perguntas, completo = 20
  nota: number;           // 0–100 calculada com frequência + posição
  resultados: ResultadoPergunta[];
  criadoEm: string;
};


let cliente: Redis | null = null;
function redis(): Redis {
  cliente ??= new Redis({ url: config.upstashUrl(), token: config.upstashToken() });
  return cliente;
}

// Remove acentos e caracteres especiais para comparação sem erro de acento/maiúscula.
function normKey(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export async function salvarDiagnostico(d: Diagnostico): Promise<void> {
  const chave = `diagnostico:${d.criadoEm}:${d.negocio}`;
  const idxChave = `negocio-idx:${normKey(d.negocio)}:${normKey(d.cidade)}`;
  // Salva por chave interna, por token (link do cliente) e por índice nome+cidade.
  await Promise.all([
    redis().set(chave, d),
    redis().set(`relatorio:${d.token}`, d),
    redis().set(idxChave, d.token),
  ]);
}

// Busca o token do diagnóstico mais recente para este negócio+cidade (ignora acentos/maiúsculas).
export async function buscarTokenPorNomeCidade(nome: string, cidade: string): Promise<string | null> {
  const idxChave = `negocio-idx:${normKey(nome)}:${normKey(cidade)}`;
  return redis().get<string>(idxChave);
}

// ── Controle de gasto de prospecção ──────────────────────────────────────────
// Acumula o custo real de cada diagnóstico rodado no mês atual.
// Chave: "gasto:YYYY-MM"  →  número em dólares (float)

function chaveMes(): string {
  const d = new Date();
  return `gasto:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export async function registrarGasto(dolares: number): Promise<void> {
  const atual = (await redis().get<number>(chaveMes())) ?? 0;
  await redis().set(chaveMes(), atual + dolares);
}

export async function buscarGastoMes(): Promise<number> {
  return (await redis().get<number>(chaveMes())) ?? 0;
}

// Orçamento mensal de prospecção em dólares (padrão US$ 1,00 se nunca configurado).
export async function buscarOrcamento(): Promise<number> {
  return (await redis().get<number>("orcamento:prospeccao")) ?? 1.0;
}

export async function setOrcamento(dolares: number): Promise<void> {
  await redis().set("orcamento:prospeccao", dolares);
}

export async function buscarPorToken(token: string): Promise<Diagnostico | null> {
  return redis().get<Diagnostico>(`relatorio:${token}`);
}

export async function criarPendente(negocio: string, cidade: string, categoria: string): Promise<string> {
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2,"0")).join("");
  const d: Diagnostico = {
    id: token, token, negocio, cidade, categoria,
    status: "aguardando", nota: 0, resultados: [],
    criadoEm: new Date().toISOString(),
  };
  await redis().set(`relatorio:${token}`, d);
  return token;
}

export async function buscarDiagnosticos(negocio: string): Promise<Diagnostico[]> {
  // Busca todas as chaves que pertencem a este negócio.
  const chaves = await redis().keys(`diagnostico:*:${negocio}`);
  if (chaves.length === 0) return [];
  const resultados = await redis().mget<Diagnostico[]>(...chaves);
  return resultados.filter((r): r is Diagnostico => r !== null);
}

// ── Solicitações de diagnóstico ──────────────────────────────────────────────
// Quando um comerciante preenche o formulário, salva aqui como "pendente".
// João roda o diagnóstico pelo terminal e manda o link depois.

export type Solicitacao = {
  id: string;
  token?: string;  // token do relatório gerado na hora do envio
  negocio: string;
  cidade: string;
  categoria: string;
  contato: string;
  criadaEm: string;
};

export async function salvarSolicitacao(s: Solicitacao): Promise<void> {
  await redis().set(`solicitacao:${s.id}`, s);
  // Lista ordenada por data para ver as mais recentes
  await redis().lpush("solicitacoes", s.id);
}

export async function listarSolicitacoes(limite = 20): Promise<Solicitacao[]> {
  const ids = await redis().lrange("solicitacoes", 0, limite - 1);
  if (ids.length === 0) return [];
  const itens = await redis().mget<Solicitacao[]>(...ids.map((id) => `solicitacao:${id}`));
  return itens.filter((s): s is Solicitacao => s !== null);
}

// Vincula contato (WhatsApp ou e-mail) ao token do relatório
export async function vincularEmail(email: string, token: string): Promise<void> {
  await redis().set(`email:${email.toLowerCase().trim()}`, token);
}

export async function buscarTokenPorEmail(email: string): Promise<string | null> {
  return redis().get<string>(`email:${email.toLowerCase().trim()}`);
}

export async function vincularWhatsapp(whatsapp: string, token: string): Promise<void> {
  const num = whatsapp.replace(/\D/g, "");
  await redis().set(`whatsapp:${num}`, token);
}

export async function buscarTokenPorWhatsapp(whatsapp: string): Promise<string | null> {
  const num = whatsapp.replace(/\D/g, "");
  return redis().get<string>(`whatsapp:${num}`);
}

// Conta com senha (WhatsApp + hash da senha → token)
export async function criarContaComSenha(whatsapp: string, senhaHash: string, token: string): Promise<void> {
  const num = whatsapp.replace(/\D/g, "");
  await redis().set(`conta:${num}`, { senhaHash, token });
  // também mantém o mapeamento simples por WhatsApp
  await redis().set(`whatsapp:${num}`, token);
}

export async function buscarContaPorSenha(whatsapp: string, senhaHash: string): Promise<string | null> {
  const num = whatsapp.replace(/\D/g, "");
  const conta = await redis().get<{ senhaHash: string; token: string }>(`conta:${num}`);
  if (!conta || conta.senhaHash !== senhaHash) return null;
  return conta.token;
}

export async function temConta(whatsapp: string): Promise<boolean> {
  const num = whatsapp.replace(/\D/g, "");
  const conta = await redis().get(`conta:${num}`);
  return conta !== null;
}

// Retorna a conta raw (sem verificar senha) — para dar mensagens de erro melhores
export async function buscarContaRaw(whatsapp: string): Promise<{ senhaHash: string; token: string } | null> {
  const num = whatsapp.replace(/\D/g, "");
  return redis().get<{ senhaHash: string; token: string }>(`conta:${num}`);
}

// Conta com senha via e-mail
export async function criarContaComEmail(email: string, senhaHash: string, token: string): Promise<void> {
  const em = email.toLowerCase().trim();
  await redis().set(`conta:email:${em}`, { senhaHash, token });
  await redis().set(`email:${em}`, token);
}

export async function buscarContaEmailRaw(email: string): Promise<{ senhaHash: string; token: string } | null> {
  const em = email.toLowerCase().trim();
  return redis().get<{ senhaHash: string; token: string }>(`conta:email:${em}`);
}
