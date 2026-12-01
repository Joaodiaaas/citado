import { notFound } from "next/navigation";
import { buscarPorToken } from "../../../lib/redis";

export const dynamic = "force-dynamic";

function iconeOlho() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function iconeLink() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
    </svg>
  );
}

export default async function Relatorio({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const d = await buscarPorToken(token);
  if (!d) notFound();

  const totalRuns = d.resultados.length;
  const citados = d.resultados.filter((r) => r.citado).length;
  const pct = Math.round((citados / totalRuns) * 100);
  const data = new Date(d.criadoEm).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });

  const frase =
    d.nota === 0 ? "O ChatGPT não citou o negócio em nenhuma das pesquisas testadas."
    : d.nota < 25 ? "O ChatGPT raramente cita o negócio. Há bastante espaço para melhorar."
    : d.nota < 55 ? "O ChatGPT cita o negócio às vezes. Dá para crescer."
    : "O ChatGPT cita o negócio com frequência. Bom resultado.";

  // Concorrentes mais citados
  const contagemConcorrentes = new Map<string, number>();
  for (const r of d.resultados) {
    for (const c of r.concorrentes) {
      contagemConcorrentes.set(c, (contagemConcorrentes.get(c) ?? 0) + 1);
    }
  }
  const concorrentes = [...contagemConcorrentes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Domínios consultados
  const dominios = [
    ...new Map(
      d.resultados
        .flatMap((r) => r.fontes)
        .map((url) => { try { return new URL(url).hostname.replace("www.", ""); } catch { return url; } })
        .filter(Boolean)
        .map((d) => [d, d])
    ).values(),
  ].slice(0, 10);

  // Ações (na Frente B serão ligadas às evidências)
  const acoes = [
    { titulo: "Complete o Perfil da Empresa no Google", detalhe: "Horários, fotos, serviços e uma descrição completa são as primeiras fontes que o ChatGPT consulta para indicar negócios locais." },
    { titulo: "Peça avaliações recentes", detalhe: "Avaliações dos últimos 3 meses têm muito mais peso. Mande o link direto do Google para clientes satisfeitos com um pedido curto." },
    { titulo: "Crie uma página de Perguntas Frequentes no seu site", detalhe: "Uma página com as dúvidas mais comuns faz o ChatGPT encontrar e citar seu negócio ao responder perguntas parecidas." },
  ];

  const s = {
    page:    "max-width:600px;margin:0 auto;padding:32px 20px 64px",
    section: "margin-bottom:40px",
    card:    "background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:14px 18px",
    label:   "font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:12px",
    muted:   "color:var(--muted);font-size:15px",
    hr:      "border:none;border-top:1px solid var(--border);margin:0 0 40px",
  } as const;

  return (
    <main style={{ maxWidth: 600, margin: "0 auto", padding: "32px 20px 64px" }}>

      {/* Cabeçalho */}
      <header style={{ marginBottom: 32, borderBottom: "1px solid var(--border)", paddingBottom: 24 }}>
        <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 6 }}>{data}</p>
        <h1 style={{ fontFamily: "var(--text-serif)", fontSize: 28, fontWeight: 400, lineHeight: 1.2, marginBottom: 4 }}>
          {d.negocio}
        </h1>
        <p style={{ color: "var(--muted)", fontSize: 15 }}>{d.categoria} · {d.cidade}</p>
      </header>

      {/* Nota */}
      <section style={{ marginBottom: 40 }}>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--muted)", display: "block", marginBottom: 12 }}>
          Resultado
        </span>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 10 }}>
          <span style={{ fontFamily: "var(--text-serif)", fontSize: 80, lineHeight: 1, color: "var(--primary)" }}>
            {d.nota}
          </span>
          <span style={{ fontSize: 20, color: "var(--muted)" }}>/100</span>
        </div>
        <p style={{ fontSize: 17, maxWidth: 420, marginBottom: 8 }}>{frase}</p>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>
          Citado em {citados} de {totalRuns} pesquisas · nota considera frequência e posição na lista
        </p>
      </section>

      <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "0 0 40px" }} />

      {/* Quem aparece no lugar */}
      {concorrentes.length > 0 && (
        <section style={{ marginBottom: 40 }}>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--muted)", display: "block", marginBottom: 12 }}>
            Quem aparece no seu lugar
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {concorrentes.map(([nome, vezes], i) => (
              <div key={i} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 15, fontWeight: 500 }}>{nome}</span>
                <span style={{ background: "var(--lime-bg)", color: "var(--fg)", fontSize: 13, fontWeight: 600, padding: "2px 10px", borderRadius: 20 }}>
                  {vezes}× citado
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Perguntas com trechos */}
      <section style={{ marginBottom: 40 }}>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--muted)", display: "block", marginBottom: 12 }}>
          Perguntas testadas ({totalRuns})
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {d.resultados.map((r, i) => (
            <div key={i} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 16px" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ flexShrink: 0, marginTop: 1 }}>{r.citado ? "✅" : "❌"}</span>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 15, marginBottom: r.trechoEncontrado ? 6 : 0 }}>{r.pergunta}</p>
                  {r.trechoEncontrado && (
                    <p style={{ fontSize: 13, color: "var(--muted)", fontStyle: "italic", lineHeight: 1.5 }}>
                      "{r.trechoEncontrado}"
                    </p>
                  )}
                </div>
                {r.posicao && (
                  <span style={{ flexShrink: 0, fontSize: 12, color: "var(--primary)", fontWeight: 600, background: "var(--lime-bg)", padding: "2px 8px", borderRadius: 4 }}>
                    #{r.posicao}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "0 0 40px" }} />

      {/* Fontes */}
      {dominios.length > 0 && (
        <section style={{ marginBottom: 40 }}>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--muted)", display: "block", marginBottom: 12 }}>
            De onde o ChatGPT tirou a informação
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {dominios.map((dominio, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: i < dominios.length - 1 ? "1px solid var(--border)" : "none" }}>
                <span style={{ color: "var(--muted)" }}>{iconeLink()}</span>
                <span style={{ fontSize: 15 }}>{dominio}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "0 0 40px" }} />

      {/* Ações */}
      <section style={{ marginBottom: 40 }}>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--muted)", display: "block", marginBottom: 12 }}>
          O que fazer esta semana
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {acoes.map((a, i) => (
            <div key={i} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "16px 18px", display: "flex", gap: 14 }}>
              <span style={{ background: "var(--lime-bg)", color: "var(--fg)", borderRadius: 4, fontWeight: 700, fontSize: 13, padding: "2px 8px", flexShrink: 0, marginTop: 2, lineHeight: 1.4 }}>
                {i + 1}
              </span>
              <div>
                <p style={{ fontWeight: 600, marginBottom: 4, fontSize: 16 }}>{a.titulo}</p>
                <p style={{ color: "var(--muted)", fontSize: 15, lineHeight: 1.5 }}>{a.detalhe}</p>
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
