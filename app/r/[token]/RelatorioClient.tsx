"use client";

import { useState } from "react";
import type { Diagnostico } from "../../../lib/redis";

const ACOES = [
  { titulo: "Complete o Perfil da Empresa no Google",    esforco: "30 min", detalhe: "Horários, fotos reais, lista de serviços e uma descrição com as palavras que seus clientes usam." },
  { titulo: "Peça avaliações recentes",                  esforco: "2 dias", detalhe: "Mande o link direto do Google para clientes satisfeitos. Avaliações do último mês valem mais." },
  { titulo: "Crie uma página de Perguntas Frequentes",   esforco: "2–3 h",  detalhe: "Uma página com as dúvidas mais comuns faz o ChatGPT encontrar e citar seu negócio ao responder perguntas parecidas." },
  { titulo: "Cadastre-se em guias locais gratuitos",     esforco: "1 h",    detalhe: "Doctoralia, Yelp, Foursquare e guias do seu setor aumentam as chances de aparecer nas fontes que a IA consulta." },
  { titulo: "Adicione dados estruturados ao site",       esforco: "2–4 h",  detalhe: "O código de marcação (Schema.org) informa à IA endereço, horários e serviços de forma padronizada." },
];

const CATS = ["geral", "preço", "horário", "bairro", "específico", "serviço"] as const;

type Aba = "conta" | "dashboard" | "resultados" | "melhorias";

const CSS = `
  *, *::before, *::after { box-sizing: border-box; }

  /* ── Layout geral ── */
  .r-app { display: flex; min-height: 100dvh; }

  /* ── Sidebar ── */
  .r-sidebar {
    width: 220px; flex-shrink: 0;
    background: var(--surface); border-right: 1px solid var(--border);
    display: flex; flex-direction: column;
    position: sticky; top: 0; height: 100dvh;
  }
  .r-sidebar-top {
    padding: 20px 20px 0;
    border-bottom: 1px solid var(--border);
    padding-bottom: 20px;
  }
  .r-sidebar-logo { font-weight: 700; font-size: 16px; color: var(--primary); letter-spacing: -.02em; }
  .r-sidebar-neg  { font-size: 13px; color: var(--muted); margin-top: 4px; line-height: 1.4; }

  .r-nav { padding: 16px 12px; display: flex; flex-direction: column; gap: 2px; flex: 1; }
  .r-nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; border-radius: 7px; cursor: pointer;
    font-size: 15px; color: var(--muted); font-weight: 500;
    border: none; background: none; width: 100%; text-align: left;
    font-family: var(--text-body); transition: background .1s, color .1s;
  }
  .r-nav-item:hover { background: var(--bg); color: var(--fg); }
  .r-nav-item.ativo { background: var(--bg); color: var(--primary); font-weight: 600; }
  .r-nav-item svg { flex-shrink: 0; }

  .r-sidebar-footer {
    padding: 16px 20px;
    border-top: 1px solid var(--border);
    font-size: 12px; color: var(--muted); line-height: 1.5;
  }

  /* ── Conteúdo principal ── */
  .r-main { flex: 1; min-width: 0; }

  .r-topbar {
    position: sticky; top: 0; z-index: 10;
    background: var(--bg); border-bottom: 1px solid var(--border);
    padding: 14px 28px; display: flex; align-items: center;
    justify-content: space-between; gap: 16px;
  }
  .r-topbar-title { font-size: 17px; font-weight: 600; color: var(--fg); }
  .r-topbar-meta  { font-size: 14px; color: var(--muted); text-align: right; line-height: 1.4; }

  .r-content { padding: 32px 28px 80px; max-width: 820px; }

  /* ── Cards ── */
  .r-cards { display: grid; grid-template-columns: repeat(3,1fr); gap: 10px; margin-bottom: 20px; }
  @media (max-width: 540px) { .r-cards { grid-template-columns: 1fr; } }

  .r-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 8px; padding: 20px 22px;
  }
  .r-label {
    font-size: 12px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase;
    color: var(--muted); display: block; margin-bottom: 12px;
  }
  .r-big { font-family: var(--text-serif); font-size: 48px; line-height: 1; color: var(--primary); font-weight: 400; }
  .r-big sup { font-size: 18px; color: var(--muted); font-family: var(--text-body); font-weight: 400; vertical-align: baseline; margin-left: 2px; }
  .r-nd { font-size: 26px; color: var(--muted); line-height: 1.2; padding-top: 8px; }
  .r-card-sub { font-size: 15px; color: var(--muted); margin-top: 6px; }

  /* ── Barras de categoria ── */
  .r-bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
  .r-bar-row:last-child { margin-bottom: 0; }
  .r-bar-label { font-size: 15px; color: var(--fg); min-width: 72px; }
  .r-bar-conc  { font-size: 15px; color: var(--fg); min-width: 140px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .r-bar-track { flex: 1; background: var(--border); border-radius: 3px; height: 7px; overflow: hidden; }
  .r-bar-fill  { height: 100%; background: var(--primary); border-radius: 3px; transition: width .4s ease; }
  .r-bar-pct   { font-size: 15px; font-weight: 600; color: var(--fg); min-width: 36px; text-align: right; }

  /* ── Sites ── */
  .r-site-row {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 11px 0; border-bottom: 1px solid var(--border);
  }
  .r-site-row:first-child { padding-top: 0; }
  .r-site-row:last-child  { border-bottom: none; padding-bottom: 0; }
  .r-site-name { font-size: 16px; color: var(--fg); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .r-badge-y { font-size: 13px; font-weight: 600; background: var(--lime-bg); color: var(--fg); padding: 3px 10px; border-radius: 20px; white-space: nowrap; flex-shrink: 0; }
  .r-badge-n { font-size: 13px; color: var(--muted); white-space: nowrap; flex-shrink: 0; }

  /* ── Ações ── */
  .r-action-row { display: flex; gap: 14px; align-items: flex-start; padding: 16px 0; border-bottom: 1px solid var(--border); }
  .r-action-row:first-child { padding-top: 0; }
  .r-action-row:last-child  { border-bottom: none; padding-bottom: 0; }
  .r-action-num {
    width: 28px; height: 28px; border-radius: 50%; background: var(--lime-bg);
    color: var(--fg); font-weight: 700; font-size: 14px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .r-action-title { font-size: 17px; font-weight: 600; color: var(--fg); margin-bottom: 4px; }
  .r-action-esforco { font-size: 15px; color: var(--muted); margin-bottom: 4px; }
  .r-action-detalhe { font-size: 15px; color: var(--muted); line-height: 1.6; }

  /* ── Evolução ── */
  .r-evo { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 32px; text-align: center; margin-top: 20px; }
  .r-evo p { font-size: 17px; color: var(--muted); line-height: 1.6; }

  /* ── Badge modo curto ── */
  .r-badge-curto {
    display: inline-flex; align-items: center; gap: 6px;
    background: #fff3cd; color: #856404;
    font-size: 13px; font-weight: 600; border-radius: 999px;
    padding: 4px 12px; white-space: nowrap;
  }
  .r-convite {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 10px; padding: 20px 22px; margin-top: 12px;
  }
  .r-convite-titulo { font-size: 15px; font-weight: 600; color: var(--fg); margin-bottom: 6px; }
  .r-convite-texto  { font-size: 15px; color: var(--muted); line-height: 1.6; }

  /* ── Aguardando ── */
  .r-aguardando {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    min-height: 320px; gap: 20px; text-align: center;
  }
  .r-aguardando-icon {
    width: 56px; height: 56px; border-radius: 50%; background: var(--lime-bg);
    display: flex; align-items: center; justify-content: center;
  }
  .r-aguardando h2 { font-family: var(--text-serif); font-size: 26px; font-weight: 400; color: var(--fg); }
  .r-aguardando p { font-size: 17px; color: var(--muted); line-height: 1.6; max-width: 420px; }
  .r-aguardando-neg { font-size: 15px; color: var(--muted); background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 10px 18px; margin-top: 4px; }

  /* ── Stack (gap entre cards) ── */
  .r-stack { display: flex; flex-direction: column; gap: 12px; }
  .r-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 600px) { .r-two { grid-template-columns: 1fr; } }

  /* ── Tela de conta ── */
  .r-conta-wrap { max-width: 540px; }
  .r-conta-neg {
    font-family: var(--text-serif); font-size: 32px; font-weight: 700;
    color: var(--fg); margin: 0 0 6px; line-height: 1.2;
  }
  .r-conta-meta { font-size: 15px; color: var(--muted); margin-bottom: 28px; }
  .r-conta-status {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 8px 14px; border-radius: 999px; font-size: 14px; font-weight: 600;
    margin-bottom: 28px;
  }
  .r-conta-status-ok  { background: var(--lime-bg); color: #1a5c1a; }
  .r-conta-status-esp { background: #fff3cd; color: #856404; }
  .r-conta-btn {
    display: inline-block; background: var(--primary); color: #fff;
    font-size: 15px; font-weight: 600; font-family: var(--text-body);
    border: none; border-radius: 999px; padding: 12px 24px;
    cursor: pointer; transition: opacity .15s; text-decoration: none; margin-bottom: 32px;
  }
  .r-conta-btn:hover { opacity: .88; }
  .r-conta-criar {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 10px; padding: 24px;
  }
  .r-conta-criar-titulo { font-size: 17px; font-weight: 600; color: var(--fg); margin-bottom: 4px; }
  .r-conta-criar-sub { font-size: 14px; color: var(--muted); margin-bottom: 18px; line-height: 1.5; }
  .r-cc-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 14px; }
  .r-cc-label { font-size: 13px; font-weight: 600; color: var(--fg); }
  .r-cc-input {
    font-size: 15px; font-family: var(--text-body); color: var(--fg);
    background: var(--bg); border: 1px solid var(--border);
    border-radius: 7px; padding: 10px 12px; outline: none; transition: border-color .15s;
  }
  .r-cc-input:focus { border-color: var(--primary); }
  .r-cc-erro { font-size: 13px; color: #c0392b; margin-bottom: 10px; }
  .r-cc-btn {
    width: 100%; background: var(--fg); color: var(--bg);
    font-size: 15px; font-weight: 600; font-family: var(--text-body);
    border: none; border-radius: 999px; padding: 12px 24px;
    cursor: pointer; transition: opacity .15s;
  }
  .r-cc-btn:disabled { opacity: .55; cursor: not-allowed; }
  .r-cc-ok { font-size: 14px; color: #1a5c1a; font-weight: 600; padding: 8px 0; }

  /* ── Criar conta ── */
  .r-save {
    margin: 0 12px 12px; padding: 14px 16px;
    background: var(--bg); border: 1px solid var(--border);
    border-radius: 8px;
  }
  .r-save-title { font-size: 13px; font-weight: 600; color: var(--fg); margin-bottom: 3px; }
  .r-save-sub   { font-size: 12px; color: var(--muted); margin-bottom: 10px; line-height: 1.4; }
  .r-save-input {
    width: 100%; font-size: 13px; font-family: var(--text-body); color: var(--fg);
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 6px; padding: 8px 10px; outline: none; margin-bottom: 8px;
    transition: border-color .15s;
  }
  .r-save-input:focus { border-color: var(--primary); }
  .r-save-btn {
    width: 100%; background: var(--primary); color: #fff;
    font-size: 13px; font-weight: 600; font-family: var(--text-body);
    border: none; border-radius: 999px; padding: 8px 12px;
    cursor: pointer; transition: opacity .15s;
  }
  .r-save-btn:disabled { opacity: .55; cursor: not-allowed; }
  .r-save-ok { font-size: 12px; color: #1a5c1a; font-weight: 600; text-align: center; padding: 4px 0; }

  /* ── Mobile: sidebar vira tabs no topo ── */
  @media (max-width: 700px) {
    .r-app { flex-direction: column; }
    .r-main { overflow-x: hidden; }
    .r-sidebar {
      width: 100%; height: auto; position: static;
      border-right: none; border-bottom: 1px solid var(--border);
      flex-direction: row; align-items: center;
    }
    .r-sidebar-top { display: none; }
    .r-sidebar-footer { display: none; }
    .r-nav { flex-direction: row; padding: 8px 12px; gap: 4px; overflow-x: auto; }
    .r-nav-item { padding: 8px 14px; white-space: nowrap; font-size: 14px; flex-shrink: 0; }
    .r-topbar { padding: 12px 16px; }
    .r-topbar-meta { display: none; }
    .r-content { padding: 20px 16px 60px; }
  }
  @media (max-width: 480px) {
    .r-cards { grid-template-columns: 1fr; }
  }
`;

function AguardandoConteudo({ negocio, cidade, categoria }: { negocio: string; cidade: string; categoria: string }) {
  return (
    <div className="r-aguardando">
      <div className="r-aguardando-icon">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
      </div>
      <h2>Análise em andamento</h2>
      <p>Estamos fazendo 20 perguntas ao ChatGPT sobre o seu negócio. O resultado chega em até 2 horas.</p>
      <div className="r-aguardando-neg">{negocio} · {cidade} · {categoria}</div>
    </div>
  );
}

export default function RelatorioClient({ diagnostico: d }: { diagnostico: Diagnostico }) {
  const [aba, setAba] = useState<Aba>("conta");
  const [contaWpp, setContaWpp] = useState("");
  const [contaSenha, setContaSenha] = useState("");
  const [contaConf, setContaConf] = useState("");
  const [contaCriando, setContaCriando] = useState(false);
  const [contaOk, setContaOk] = useState(false);
  const [contaErro, setContaErro] = useState("");
  const aguardando = d.status === "aguardando";

  async function criarConta(e: React.FormEvent) {
    e.preventDefault();
    if (!contaWpp.trim() || !contaSenha.trim()) { setContaErro("Preencha todos os campos."); return; }
    if (contaSenha !== contaConf) { setContaErro("As senhas não coincidem."); return; }
    if (contaSenha.length < 4) { setContaErro("Senha precisa ter pelo menos 4 caracteres."); return; }
    setContaCriando(true); setContaErro("");
    try {
      const res = await fetch("/api/criar-conta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsapp: contaWpp, senha: contaSenha, token: d.token }),
      });
      const data = await res.json() as { ok?: boolean; erro?: string };
      if (data.ok) { setContaOk(true); }
      else { setContaErro(data.erro ?? "Erro ao criar conta."); }
    } catch { setContaErro("Sem conexão. Tente de novo."); }
    finally { setContaCriando(false); }
  }

  // Cálculos
  const totalRuns = d.resultados.length;
  const citados   = d.resultados.filter((r) => r.citado).length;
  const taxaPct   = Math.round((citados / totalRuns) * 100);

  const comPos   = d.resultados.filter((r) => r.citado && r.posicao !== null);
  const posMedia = comPos.length > 0
    ? Math.round(comPos.reduce((s, r) => s + r.posicao!, 0) / comPos.length)
    : null;

  const temCategoria = d.resultados.some((r) => r.categoria != null);
  const porCat = temCategoria
    ? (CATS.map((cat) => {
        const rows = d.resultados.filter((r) => r.categoria === cat);
        if (rows.length === 0) return null;
        const c = rows.filter((r) => r.citado).length;
        return { cat, pct: Math.round((c / rows.length) * 100) };
      }).filter(Boolean) as { cat: string; pct: number }[])
    : [];

  const contConc = new Map<string, number>();
  for (const r of d.resultados) for (const c of (r.concorrentes ?? [])) contConc.set(c, (contConc.get(c) ?? 0) + 1);
  const concorrentes = [...contConc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxConc = concorrentes[0]?.[1] ?? 1;

  const citadosDom = new Set<string>();
  const todosDom   = new Map<string, number>();
  for (const r of d.resultados) {
    for (const url of (r.fontes ?? [])) {
      try {
        const dom = new URL(url).hostname.replace("www.", "");
        todosDom.set(dom, (todosDom.get(dom) ?? 0) + 1);
        if (r.citado) citadosDom.add(dom);
      } catch { /* URL inválida */ }
    }
  }
  const sites = [...todosDom.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  const data = new Date(d.criadoEm).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });

  const abaLabel = aba === "conta" ? "Minha conta" : aba === "dashboard" ? "Dashboard" : aba === "resultados" ? "Resultados" : "Melhorias";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div className="r-app">

        {/* ── Sidebar ── */}
        <aside className="r-sidebar">
          <div className="r-sidebar-top">
            <div className="r-sidebar-logo">Citado</div>
            <div className="r-sidebar-neg">{d.negocio}<br />{d.cidade} · {d.categoria}</div>
          </div>

          <nav className="r-nav">
            <button className={`r-nav-item${aba === "conta" ? " ativo" : ""}`} onClick={() => setAba("conta")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              Minha conta
            </button>
            <button className={`r-nav-item${aba === "dashboard" ? " ativo" : ""}`} onClick={() => setAba("dashboard")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
              </svg>
              Dashboard
            </button>
            <button className={`r-nav-item${aba === "resultados" ? " ativo" : ""}`} onClick={() => setAba("resultados")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
              </svg>
              Resultados
            </button>
            <button className={`r-nav-item${aba === "melhorias" ? " ativo" : ""}`} onClick={() => setAba("melhorias")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
              Melhorias
            </button>
          </nav>

          {/* Criar conta — desktop */}
          {!contaOk && (
            <div className="r-save">
              <div className="r-save-title">Criar login</div>
              <div className="r-save-sub">Crie sua conta para entrar de qualquer dispositivo.</div>
              <button className="r-save-btn" onClick={() => setAba("conta")}>Criar minha conta →</button>
            </div>
          )}
          {contaOk && (
            <div className="r-save">
              <p className="r-save-ok">✓ Conta criada! Use "Já tenho relatório" na página inicial para entrar.</p>
            </div>
          )}

          <div className="r-sidebar-footer">
            Amostra feita por IA — resultado pode variar a cada pergunta.
          </div>
        </aside>

        {/* ── Conteúdo principal ── */}
        <main className="r-main">
          <div className="r-topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="r-topbar-title">{abaLabel}</span>
              {d.modo === "curto" && (
                <span className="r-badge-curto">⚡ Teste rápido · 5 perguntas</span>
              )}
            </div>
            <div className="r-topbar-meta">
              <div>{d.negocio}</div>
              <div>{data}</div>
            </div>
          </div>

          <div className="r-content">

            {/* ── Minha conta ── */}
            {aba === "conta" && (
              <div className="r-conta-wrap">
                <h1 className="r-conta-neg">{d.negocio}</h1>
                <p className="r-conta-meta">{d.cidade} · {d.categoria} · análise de {data}</p>
                {d.status === "pronto"
                  ? <div className="r-conta-status r-conta-status-ok">✓ Relatório pronto · nota {d.nota}/100</div>
                  : <div className="r-conta-status r-conta-status-esp">⏳ Análise em andamento</div>
                }
                {d.status === "pronto" && (
                  <div><br />
                    <button className="r-conta-btn" onClick={() => setAba("dashboard")}>Ver resultados →</button>
                  </div>
                )}

                {/* Criar conta com senha */}
                <div className="r-conta-criar">
                  <div className="r-conta-criar-titulo">
                    {contaOk ? "✓ Conta criada!" : "Crie seu acesso"}
                  </div>
                  {contaOk ? (
                    <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.5 }}>
                      Na próxima vez, clique em <strong>"Já tenho relatório"</strong> na página inicial e entre com seu WhatsApp e senha.
                    </p>
                  ) : (
                    <>
                      <p className="r-conta-criar-sub">Crie um login com WhatsApp + senha para acessar de qualquer dispositivo, sem precisar guardar o link.</p>
                      <form onSubmit={criarConta}>
                        <div className="r-cc-field">
                          <label className="r-cc-label">WhatsApp</label>
                          <input className="r-cc-input" type="tel" placeholder="(31) 99999-9999"
                            value={contaWpp} onChange={e => { setContaWpp(e.target.value); setContaErro(""); }}
                            autoComplete="tel" />
                        </div>
                        <div className="r-cc-field">
                          <label className="r-cc-label">Senha</label>
                          <input className="r-cc-input" type="password" placeholder="Mínimo 4 caracteres"
                            value={contaSenha} onChange={e => { setContaSenha(e.target.value); setContaErro(""); }}
                            autoComplete="new-password" />
                        </div>
                        <div className="r-cc-field">
                          <label className="r-cc-label">Confirmar senha</label>
                          <input className="r-cc-input" type="password" placeholder="Repita a senha"
                            value={contaConf} onChange={e => { setContaConf(e.target.value); setContaErro(""); }}
                            autoComplete="new-password" />
                        </div>
                        {contaErro && <p className="r-cc-erro">{contaErro}</p>}
                        <button className="r-cc-btn" type="submit" disabled={contaCriando}>
                          {contaCriando ? "Criando..." : "Criar minha conta"}
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* ── Dashboard ── */}
            {aba === "dashboard" && aguardando && <AguardandoConteudo negocio={d.negocio} cidade={d.cidade} categoria={d.categoria} />}
            {aba === "dashboard" && !aguardando && (
              <div className="r-stack">
                <div className="r-cards">
                  <div className="r-card">
                    <span className="r-label">Nota</span>
                    <div className="r-big">{d.nota}<sup>/100</sup></div>
                    <p className="r-card-sub">{d.cidade} · {d.categoria}</p>
                  </div>
                  <div className="r-card">
                    <span className="r-label">Taxa de citação</span>
                    <div className="r-big">{taxaPct}<sup>%</sup></div>
                    <p className="r-card-sub">{citados} de {totalRuns} respostas</p>
                  </div>
                  <div className="r-card">
                    <span className="r-label">Posição média</span>
                    {posMedia !== null
                      ? <><div className="r-big">{posMedia}<sup>º</sup></div><p className="r-card-sub">na lista de respostas</p></>
                      : <><div className="r-nd">n/d</div><p className="r-card-sub">ainda não foi citado</p></>
                    }
                  </div>
                </div>

                {porCat.length > 0 && (
                  <div className="r-card">
                    <span className="r-label">Presença por tipo de pergunta</span>
                    {porCat.map((c, i) => (
                      <div key={i} className="r-bar-row">
                        <span className="r-bar-label">{c.cat}</span>
                        <div className="r-bar-track"><div className="r-bar-fill" style={{ width: `${c.pct}%` }} /></div>
                        <span className="r-bar-pct">{c.pct}%</span>
                      </div>
                    ))}
                  </div>
                )}

                {!d.modo || d.modo === "completo" ? (
                  <div className="r-evo">
                    <span className="r-label">Evolução da nota</span>
                    <p>Esta é a primeira medição.<br />Vamos medir de novo daqui a 7 dias para acompanhar a evolução.</p>
                  </div>
                ) : (
                  <div className="r-convite">
                    <div className="r-convite-titulo">Quer saber mais?</div>
                    <p className="r-convite-texto">O relatório completo, com 15 perguntas, fontes e ações, é feito na conversa.</p>
                  </div>
                )}
              </div>
            )}

            {/* ── Resultados ── */}
            {aba === "resultados" && aguardando && <AguardandoConteudo negocio={d.negocio} cidade={d.cidade} categoria={d.categoria} />}
            {aba === "resultados" && !aguardando && (
              <div className="r-stack">
                {concorrentes.length > 0 && (
                  <div className="r-card">
                    <span className="r-label">Quem aparece no seu lugar</span>
                    {concorrentes.map(([nome, vezes], i) => (
                      <div key={i} className="r-bar-row">
                        <span className="r-bar-conc">{nome}</span>
                        <div className="r-bar-track"><div className="r-bar-fill" style={{ width: `${Math.round((vezes / maxConc) * 100)}%` }} /></div>
                        <span className="r-bar-pct">{vezes}×</span>
                      </div>
                    ))}
                  </div>
                )}

                {sites.length > 0 && d.modo !== "curto" && (
                  <div className="r-card">
                    <span className="r-label">De onde a IA tirou as informações</span>
                    {sites.map(([dom], i) => (
                      <div key={i} className="r-site-row">
                        <span className="r-site-name">{dom}</span>
                        {citadosDom.has(dom)
                          ? <span className="r-badge-y">citou você aqui</span>
                          : <span className="r-badge-n">não citou você</span>
                        }
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Melhorias ── */}
            {aba === "melhorias" && aguardando && <AguardandoConteudo negocio={d.negocio} cidade={d.cidade} categoria={d.categoria} />}
            {aba === "melhorias" && !aguardando && (
              <div className="r-stack">
                {d.modo === "curto" ? (
                  <div className="r-convite">
                    <div className="r-convite-titulo">Relatório completo disponível</div>
                    <p className="r-convite-texto">O relatório completo, com 15 perguntas, fontes e ações, é feito na conversa.<br />Entre em contato para saber mais.</p>
                  </div>
                ) : (
                  <div className="r-card">
                    <span className="r-label">O que fazer esta semana</span>
                    {ACOES.map((a, i) => (
                      <div key={i} className="r-action-row">
                        <div className="r-action-num">{i + 1}</div>
                        <div>
                          <div className="r-action-title">{a.titulo}</div>
                          <div className="r-action-esforco">Esforço: {a.esforco}</div>
                          <div className="r-action-detalhe">{a.detalhe}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ textAlign: "center", paddingTop: 8 }}>
                  <button
                    onClick={() => { try { localStorage.removeItem("citado_token"); } catch { /* ok */ } window.location.href = "/"; }}
                    style={{ background: "none", border: "1px solid var(--border)", borderRadius: 999, padding: "9px 22px", fontSize: 15, color: "var(--muted)", cursor: "pointer", fontFamily: "var(--text-body)" }}
                  >
                    Analisar outro negócio
                  </button>
                </div>
              </div>
            )}

          </div>
        </main>

      </div>
    </>
  );
}
