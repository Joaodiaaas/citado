import { notFound } from "next/navigation";
import { buscarPorToken } from "../../../lib/redis";

export const dynamic = "force-dynamic";

const ACOES_PADRAO = [
  {
    titulo: "Complete o Perfil da Empresa no Google",
    detalhe: "Horários, fotos, serviços e uma descrição completa são as primeiras coisas que o ChatGPT consulta para indicar um negócio local.",
  },
  {
    titulo: "Peça avaliações recentes",
    detalhe: "Avaliações dos últimos 3 meses têm muito mais peso. Mande o link direto do Google para clientes satisfeitos com um pedido curto.",
  },
  {
    titulo: "Crie uma página de Perguntas Frequentes no seu site",
    detalhe: "Uma página com as dúvidas mais comuns faz a IA encontrar e citar seu negócio ao responder perguntas parecidas.",
  },
];

function iconeOlho() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function iconeLink() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
    </svg>
  );
}

export default async function Relatorio({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const d = await buscarPorToken(token);
  if (!d) notFound();

  const citados = d.resultados.filter((r) => r.citado).length;
  const total = d.resultados.length;
  const pct = Math.round((citados / total) * 100);
  const data = new Date(d.criadoEm).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });

  // Frase simples baseada na nota
  const frase =
    pct === 0 ? "O ChatGPT não citou o negócio em nenhuma das perguntas testadas."
    : pct < 30 ? "O ChatGPT citou o negócio em poucas perguntas. Há bastante espaço para melhorar."
    : pct < 70 ? "O ChatGPT citou o negócio em parte das perguntas. Dá para crescer."
    : "O ChatGPT citou o negócio na maioria das perguntas. Bom resultado.";

  // Domínios únicos consultados
  const dominios = [
    ...new Map(
      d.resultados
        .flatMap((r) => r.fontes)
        .map((url) => {
          try { return new URL(url).hostname.replace("www.", ""); }
          catch { return url; }
        })
        .filter(Boolean)
        .map((d) => [d, d])
    ).values(),
  ].slice(0, 10);

  const s: Record<string, React.CSSProperties> = {
    page:    { maxWidth: 600, margin: "0 auto", padding: "32px 20px 64px" },
    section: { marginBottom: 40 },
    card:    { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "16px 20px" },
    label:   { fontSize: 13, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" as const, color: "var(--muted)", marginBottom: 12, display: "block" },
    muted:   { color: "var(--muted)", fontSize: 15 },
    divider: { border: "none", borderTop: "1px solid var(--border)", margin: "0 0 40px" },
  };

  return (
    <main style={s.page}>

      {/* Cabeçalho */}
      <header style={{ ...s.section, borderBottom: "1px solid var(--border)", paddingBottom: 24 }}>
        <p style={{ ...s.muted, marginBottom: 6 }}>{data}</p>
        <h1 style={{ fontFamily: "var(--text-serif)", fontSize: 28, fontWeight: 400, lineHeight: 1.2, marginBottom: 4 }}>
          {d.negocio}
        </h1>
        <p style={s.muted}>{d.categoria} · {d.cidade}</p>
      </header>

      {/* Nota */}
      <section style={s.section}>
        <span style={s.label}>Resultado</span>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 12 }}>
          <span style={{ fontFamily: "var(--text-serif)", fontSize: 80, lineHeight: 1, color: "var(--primary)", fontWeight: 400 }}>
            {pct}%
          </span>
          <span style={{ fontSize: 17, color: "var(--muted)" }}>das pesquisas</span>
        </div>
        <p style={{ fontSize: 17, maxWidth: 420 }}>{frase}</p>
        <p style={{ ...s.muted, fontSize: 14, marginTop: 8 }}>
          Citado em {citados} de {total} perguntas testadas no ChatGPT.
        </p>
      </section>

      <hr style={s.divider} />

      {/* Perguntas testadas */}
      <section style={s.section}>
        <span style={s.label}>Perguntas testadas</span>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {d.resultados.map((r, i) => (
            <div key={i} style={{ ...s.card, display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 16px" }}>
              <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{r.citado ? "✅" : "❌"}</span>
              <span style={{ fontSize: 15 }}>{r.pergunta}</span>
            </div>
          ))}
        </div>
      </section>

      <hr style={s.divider} />

      {/* De onde a IA tirou */}
      <section style={s.section}>
        <span style={s.label}>De onde o ChatGPT tirou a informação</span>
        {dominios.length === 0 ? (
          <p style={s.muted}>Nenhuma fonte registrada neste diagnóstico.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {dominios.map((dominio, i) => (
              <div key={i} style={{ ...s.card, display: "flex", alignItems: "center", gap: 10, padding: "10px 16px" }}>
                <span style={{ color: "var(--muted)", flexShrink: 0 }}>{iconeLink()}</span>
                <span style={{ fontSize: 15 }}>{dominio}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <hr style={s.divider} />

      {/* O que fazer */}
      <section style={s.section}>
        <span style={s.label}>O que fazer esta semana</span>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {ACOES_PADRAO.map((a, i) => (
            <div key={i} style={s.card}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ background: "var(--lime-bg)", color: "var(--fg)", borderRadius: 4, fontWeight: 700, fontSize: 13, padding: "2px 7px", flexShrink: 0, marginTop: 2 }}>
                  {i + 1}
                </span>
                <div>
                  <p style={{ fontWeight: 600, marginBottom: 4 }}>{a.titulo}</p>
                  <p style={{ ...s.muted, fontSize: 15, lineHeight: 1.5 }}>{a.detalhe}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rodapé */}
      <footer style={{ borderTop: "1px solid var(--border)", paddingTop: 20, display: "flex", gap: 8, alignItems: "flex-start", color: "var(--muted)" }}>
        <span style={{ flexShrink: 0, marginTop: 2 }}>{iconeOlho()}</span>
        <p style={{ fontSize: 14, lineHeight: 1.5 }}>
          Amostra feita por inteligência artificial; não é exatamente o que cada pessoa vê no ChatGPT — cada usuário tem histórico, localização e modelo diferentes.
        </p>
      </footer>

    </main>
  );
}
