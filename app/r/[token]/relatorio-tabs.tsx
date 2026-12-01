"use client";

import { useState } from "react";
import type { Diagnostico } from "../../../lib/redis";

const ACOES = [
  {
    num: "01",
    titulo: "Perfil da Empresa no Google",
    descricao:
      "Reivindique e preencha 100% do perfil em business.google.com. Avaliações, horários e fotos são as principais fontes que as IAs consultam para indicar negócios locais.",
  },
  {
    num: "02",
    titulo: "Peça avaliações recentes",
    descricao:
      "Avaliações dos últimos 3 meses têm muito mais peso. Mande uma mensagem curta para clientes satisfeitos pedindo uma avaliação no Google com o link direto.",
  },
  {
    num: "03",
    titulo: "Crie uma página de Perguntas Frequentes",
    descricao:
      'Uma página no seu site com as dúvidas mais comuns ("qual dentista atende urgência em Lagoa Santa?") faz a IA encontrar e citar seu negócio ao responder perguntas parecidas.',
  },
];

type Tab = "resumo" | "perguntas" | "fontes" | "acoes";

export default function RelatórioTabs({ d }: { d: Diagnostico }) {
  const [aba, setAba] = useState<Tab>("resumo");

  const citados = d.resultados.filter((r) => r.citado).length;
  const total = d.resultados.length;
  const pct = Math.round((citados / total) * 100);
  const fontes = [...new Set(d.resultados.flatMap((r) => r.fontes))].slice(0, 20);
  const data = new Date(d.criadoEm).toLocaleDateString("pt-BR");

  const corNota = pct >= 60 ? "#16a34a" : pct >= 30 ? "#d97706" : "#dc2626";

  const abas: { id: Tab; label: string }[] = [
    { id: "resumo", label: "Resumo" },
    { id: "perguntas", label: `Perguntas (${total})` },
    { id: "fontes", label: `Fontes (${fontes.length})` },
    { id: "acoes", label: "Ações" },
  ];

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", maxWidth: 680, margin: "0 auto", padding: "24px 16px", color: "var(--fg)" }}>

      {/* Cabeçalho */}
      <div style={{ marginBottom: 24 }}>
        <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>
          Relatório gerado em {data}
        </p>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 2px", letterSpacing: "-0.5px" }}>
          {d.negocio}
        </h1>
        <p style={{ fontSize: 14, color: "var(--muted)", margin: 0 }}>
          {d.categoria} · {d.cidade}
        </p>
      </div>

      {/* Aviso */}
      <div style={{ background: "var(--warning-bg)", border: "1px solid var(--warning-border)", borderRadius: 8, padding: "10px 14px", marginBottom: 24, fontSize: 13, color: "var(--warning-fg)", lineHeight: 1.5 }}>
        ⚠️ <strong>Amostra feita pela API.</strong> Não é exatamente o que cada pessoa vê no ChatGPT — cada usuário tem histórico, localização e modelo diferentes.
      </div>

      {/* Abas */}
      <div style={{ display: "flex", gap: 4, borderBottom: "1px solid var(--border)", marginBottom: 24, overflowX: "auto" }}>
        {abas.map((a) => (
          <button
            key={a.id}
            onClick={() => setAba(a.id)}
            style={{
              background: "none",
              border: "none",
              borderBottom: aba === a.id ? "2px solid var(--accent)" : "2px solid transparent",
              padding: "8px 14px",
              fontSize: 14,
              fontWeight: aba === a.id ? 600 : 400,
              color: aba === a.id ? "var(--accent)" : "var(--muted)",
              cursor: "pointer",
              whiteSpace: "nowrap",
              marginBottom: -1,
            }}
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Aba: Resumo */}
      {aba === "resumo" && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, background: "var(--card)", borderRadius: 12, padding: "20px 24px", marginBottom: 20 }}>
            <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1, color: corNota, letterSpacing: "-2px" }}>
              {pct}<span style={{ fontSize: 28 }}>%</span>
            </div>
            <div>
              <p style={{ margin: "0 0 4px", fontWeight: 600 }}>Taxa de citação</p>
              <p style={{ margin: 0, fontSize: 14, color: "var(--muted)" }}>
                {citados} de {total} perguntas testadas
              </p>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ background: "var(--card)", borderRadius: 10, padding: "14px 16px" }}>
              <p style={{ margin: "0 0 4px", fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Citado</p>
              <p style={{ margin: 0, fontSize: 24, fontWeight: 700, color: "#16a34a" }}>{citados}</p>
            </div>
            <div style={{ background: "var(--card)", borderRadius: 10, padding: "14px 16px" }}>
              <p style={{ margin: "0 0 4px", fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Não citado</p>
              <p style={{ margin: 0, fontSize: 24, fontWeight: 700, color: "#dc2626" }}>{total - citados}</p>
            </div>
          </div>
        </div>
      )}

      {/* Aba: Perguntas */}
      {aba === "perguntas" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {d.resultados.map((r, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--card)", borderRadius: 8, padding: "12px 14px" }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>{r.citado ? "✅" : "❌"}</span>
              <span style={{ fontSize: 14 }}>{r.pergunta}</span>
            </div>
          ))}
        </div>
      )}

      {/* Aba: Fontes */}
      {aba === "fontes" && (
        <div>
          {fontes.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: 14 }}>Nenhuma fonte registrada neste diagnóstico.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {fontes.map((url, i) => {
                let dominio = url;
                try { dominio = new URL(url).hostname.replace("www.", ""); } catch {}
                return (
                  <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                    style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--card)", borderRadius: 8, padding: "10px 14px", textDecoration: "none", color: "inherit" }}>
                    <span style={{ fontSize: 14, fontWeight: 500, color: "var(--accent)", flexShrink: 0 }}>{dominio}</span>
                    <span style={{ fontSize: 12, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{url}</span>
                  </a>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Aba: Ações */}
      {aba === "acoes" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {ACOES.map((a) => (
            <div key={a.num} style={{ background: "var(--card)", borderRadius: 10, padding: "16px 18px", display: "flex", gap: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)", flexShrink: 0, marginTop: 2 }}>{a.num}</span>
              <div>
                <p style={{ margin: "0 0 6px", fontWeight: 600, fontSize: 15 }}>{a.titulo}</p>
                <p style={{ margin: 0, fontSize: 14, color: "var(--muted)", lineHeight: 1.6 }}>{a.descricao}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <p style={{ marginTop: 40, fontSize: 12, color: "var(--muted)", borderTop: "1px solid var(--border)", paddingTop: 16 }}>
        Citado · GEO para negócios locais brasileiros
      </p>
    </div>
  );
}
