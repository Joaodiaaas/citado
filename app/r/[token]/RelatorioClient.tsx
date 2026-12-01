"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import type { Diagnostico } from "../../../lib/redis";

const ACOES = [
  { titulo: "Complete o Perfil da Empresa no Google",    esforco: "30 min", detalhe: "Horários, fotos reais, lista de serviços e uma descrição com as palavras que seus clientes usam." },
  { titulo: "Peça avaliações recentes",                  esforco: "2 dias", detalhe: "Mande o link direto do Google para clientes satisfeitos. Avaliações do último mês valem mais." },
  { titulo: "Crie uma página de Perguntas Frequentes",   esforco: "2–3 h",  detalhe: "Uma página com as dúvidas mais comuns faz o ChatGPT encontrar e citar seu negócio ao responder perguntas parecidas." },
  { titulo: "Cadastre-se em guias locais gratuitos",     esforco: "1 h",    detalhe: "Doctoralia, Yelp, Foursquare e guias do seu setor aumentam as chances de aparecer nas fontes que a IA consulta." },
  { titulo: "Adicione dados estruturados ao site",       esforco: "2–4 h",  detalhe: "O código de marcação (Schema.org) informa à IA endereço, horários e serviços de forma padronizada." },
];

const CATS = ["geral", "preço", "horário", "bairro", "específico", "serviço"] as const;

type Aba = "dashboard" | "resultados" | "melhorias";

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

  /* ── Salvar acesso ── */
  .r-save {
    margin: 0 12px 12px; padding: 14px 16px;
    background: var(--bg); border: 1px solid var(--border);
    border-radius: 8px;
  }
  .r-save-title { font-size: 13px; font-weight: 600; color: var(--fg); margin-bottom: 4px; }
  .r-save-sub   { font-size: 12px; color: var(--muted); margin-bottom: 10px; line-height: 1.4; }
  .r-save-btn {
    display: flex; align-items: center; justify-content: center; gap: 7px;
    width: 100%; background: #fff; color: #3c4043;
    font-size: 13px; font-weight: 500; font-family: var(--text-body);
    border: 1px solid #dadce0; border-radius: 999px; padding: 8px 12px;
    cursor: pointer; transition: background .15s;
  }
  .r-save-btn:hover { background: #f8f9fa; }

  /* ── Banner móvel de acesso ── */
  .r-mobile-save {
    display: none;
    margin-bottom: 20px; padding: 14px 16px;
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 8px; text-align: center;
  }
  .r-mobile-save p { font-size: 14px; color: var(--muted); margin-bottom: 10px; }
  @media (max-width: 700px) {
    .r-mobile-save { display: block; }
    .r-save { display: none; }
  }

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
  const [aba, setAba] = useState<Aba>("dashboard");
  const aguardando = d.status === "aguardando";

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

  const abaLabel = aba === "dashboard" ? "Dashboard" : aba === "resultados" ? "Resultados" : "Melhorias";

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

          {/* Salvar acesso — desktop */}
          <div className="r-save">
            <div className="r-save-title">Salve seu acesso</div>
            <div className="r-save-sub">Acesse este relatório de qualquer dispositivo vinculando ao Google.</div>
            <button
              className="r-save-btn"
              onClick={() => signIn("google", { callbackUrl: `/vincular?token=${d.token}` })}
            >
              <svg width="15" height="15" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Vincular conta Google
            </button>
          </div>

          <div className="r-sidebar-footer">
            Amostra feita por IA — resultado pode variar a cada pergunta.
          </div>
        </aside>

        {/* ── Conteúdo principal ── */}
        <main className="r-main">
          <div className="r-topbar">
            <span className="r-topbar-title">{abaLabel}</span>
            <div className="r-topbar-meta">
              <div>{d.negocio}</div>
              <div>{data}</div>
            </div>
          </div>

          <div className="r-content">

            {/* Banner de salvar acesso — apenas mobile */}
            <div className="r-mobile-save">
              <p>Acesse este relatório de qualquer dispositivo</p>
              <button
                className="r-save-btn"
                onClick={() => signIn("google", { callbackUrl: `/vincular?token=${d.token}` })}
              >
                <svg width="15" height="15" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Vincular conta Google
              </button>
            </div>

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

                <div className="r-evo">
                  <span className="r-label">Evolução da nota</span>
                  <p>Esta é a primeira medição.<br />Vamos medir de novo daqui a 7 dias para acompanhar a evolução.</p>
                </div>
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

                {sites.length > 0 && (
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
