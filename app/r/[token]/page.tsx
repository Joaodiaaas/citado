import { notFound } from "next/navigation";
import { buscarPorToken } from "../../../lib/redis";

export const dynamic = "force-dynamic";

const ACOES = [
  { titulo: "Complete o Perfil da Empresa no Google",    esforco: "30 min", detalhe: "Horários, fotos reais, lista de serviços e uma descrição com as palavras que seus clientes usam." },
  { titulo: "Peça avaliações recentes",                  esforco: "2 dias", detalhe: "Mande o link direto do Google para clientes satisfeitos. Avaliações do último mês valem mais." },
  { titulo: "Crie uma página de Perguntas Frequentes",   esforco: "2–3 h",  detalhe: "Uma página com as dúvidas mais comuns faz o ChatGPT encontrar e citar seu negócio ao responder perguntas parecidas." },
  { titulo: "Cadastre-se em guias locais gratuitos",     esforco: "1 h",    detalhe: "Doctoralia, Yelp, Foursquare e guias do seu setor aumentam as chances de aparecer nas fontes que a IA consulta." },
  { titulo: "Adicione dados estruturados ao site",       esforco: "2–4 h",  detalhe: "O código de marcação (Schema.org) informa à IA endereço, horários e serviços de forma padronizada." },
];

const CATS = ["geral", "preço", "horário", "bairro", "convênio", "serviço"] as const;

const CSS = `
  .r-topbar {
    position: sticky; top: 0; z-index: 10; background: var(--bg);
    border-bottom: 1px solid var(--border);
    padding: 10px 20px; display: flex; align-items: center;
    justify-content: space-between; gap: 16px;
  }
  .r-topbar-logo { font-weight: 700; font-size: 15px; color: var(--primary); letter-spacing: -.02em; flex-shrink: 0; }
  .r-topbar-meta { font-size: 14px; color: var(--muted); text-align: right; line-height: 1.4; }

  .r-wrap { max-width: 760px; margin: 0 auto; padding: 36px 20px 80px; }

  .r-hero { margin-bottom: 32px; }
  .r-hero h1 {
    font-family: var(--text-serif); font-weight: 400; line-height: 1.1;
    font-size: clamp(30px, 7vw, 44px); margin-bottom: 10px; color: var(--fg);
  }
  .r-hero p { font-size: 18px; color: var(--muted); line-height: 1.4; }

  .r-stats {
    display: grid; grid-template-columns: repeat(3, 1fr);
    gap: 10px; margin-bottom: 10px;
  }
  @media (max-width: 540px) { .r-stats { grid-template-columns: 1fr; } }

  .r-stack { display: flex; flex-direction: column; gap: 10px; }

  .r-two {
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
  }
  @media (max-width: 600px) { .r-two { grid-template-columns: 1fr; } }

  .r-card { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 20px 22px; }

  .r-label {
    font-size: 12px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase;
    color: var(--muted); display: block; margin-bottom: 12px;
  }

  .r-big { font-family: var(--text-serif); font-size: 52px; line-height: 1; color: var(--primary); font-weight: 400; }
  .r-big sup { font-size: 20px; color: var(--muted); font-family: var(--text-body); font-weight: 400; vertical-align: baseline; margin-left: 2px; }
  .r-nd { font-size: 28px; color: var(--muted); font-family: var(--text-body); line-height: 1.2; padding-top: 8px; }
  .r-card-sub { font-size: 15px; color: var(--muted); margin-top: 6px; }

  .r-bar-row { display: flex; align-items: center; gap: 10px; }
  .r-bar-row + .r-bar-row { margin-top: 10px; }
  .r-bar-label { font-size: 15px; color: var(--fg); min-width: 72px; }
  .r-bar-conc  { font-size: 15px; color: var(--fg); min-width: 110px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .r-bar-track { flex: 1; background: var(--border); border-radius: 3px; height: 7px; overflow: hidden; }
  .r-bar-fill  { height: 100%; background: var(--primary); border-radius: 3px; }
  .r-bar-pct   { font-size: 15px; font-weight: 600; color: var(--fg); min-width: 36px; text-align: right; }

  .r-site-row {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 10px 0; border-bottom: 1px solid var(--border);
  }
  .r-site-row:first-child { padding-top: 0; }
  .r-site-row:last-child  { border-bottom: none; padding-bottom: 0; }
  .r-site-name { font-size: 16px; color: var(--fg); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .r-badge-y { font-size: 13px; font-weight: 600; background: var(--lime-bg); color: var(--fg); padding: 3px 10px; border-radius: 20px; white-space: nowrap; flex-shrink: 0; }
  .r-badge-n { font-size: 13px; color: var(--muted); white-space: nowrap; flex-shrink: 0; }

  .r-action-row { display: flex; gap: 14px; align-items: flex-start; padding: 14px 0; border-bottom: 1px solid var(--border); }
  .r-action-row:first-child { padding-top: 0; }
  .r-action-row:last-child  { border-bottom: none; padding-bottom: 0; }
  .r-action-dot { width: 8px; height: 8px; background: var(--primary); border-radius: 50%; flex-shrink: 0; margin-top: 7px; }
  .r-action-title { font-size: 17px; font-weight: 600; color: var(--fg); margin-bottom: 2px; }
  .r-action-esforco { font-size: 15px; color: var(--muted); }
  .r-pill {
    display: inline-block; margin-top: 20px; background: var(--primary); color: #fff;
    font-size: 15px; font-weight: 600; padding: 11px 26px; border-radius: 999px;
    border: none; cursor: pointer; font-family: var(--text-body); letter-spacing: -.01em;
  }

  .r-evo { text-align: center; padding: 32px 22px; }
  .r-evo p { font-size: 17px; color: var(--muted); line-height: 1.6; }

  .r-footer {
    margin-top: 40px; border-top: 1px solid var(--border); padding-top: 20px;
    font-size: 14px; color: var(--muted); line-height: 1.5;
    display: flex; gap: 10px; align-items: flex-start;
  }
  .r-footer svg { flex-shrink: 0; margin-top: 1px; }
`;

export default async function Relatorio({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const d = await buscarPorToken(token);
  if (!d) notFound();

  // === Cálculos ===
  const totalRuns = d.resultados.length;
  const citados   = d.resultados.filter((r) => r.citado).length;
  const taxaPct   = Math.round((citados / totalRuns) * 100);

  const comPos   = d.resultados.filter((r) => r.citado && r.posicao !== null);
  const posMedia = comPos.length > 0
    ? Math.round(comPos.reduce((s, r) => s + r.posicao!, 0) / comPos.length)
    : null;

  // Por categoria — só mostra se pelo menos 1 resultado tiver categoria explícita
  const temCategoria = d.resultados.some((r) => r.categoria != null);
  const porCat = temCategoria
    ? (CATS.map((cat) => {
        const rows = d.resultados.filter((r) => r.categoria === cat);
        if (rows.length === 0) return null;
        const c = rows.filter((r) => r.citado).length;
        return { cat, pct: Math.round((c / rows.length) * 100) };
      }).filter(Boolean) as { cat: string; pct: number }[])
    : [];

  // Concorrentes
  const contConc = new Map<string, number>();
  for (const r of d.resultados) for (const c of (r.concorrentes ?? [])) contConc.set(c, (contConc.get(c) ?? 0) + 1);
  const concorrentes = [...contConc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxConc = concorrentes[0]?.[1] ?? 1;

  // Sites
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

  const fraseSimples =
    citados === 0 ? `Não apareceu em nenhuma das ${totalRuns} respostas testadas.`
    : `Apareceu em ${citados} de ${totalRuns} respostas testadas.`;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* ── Topbar ── */}
      <div className="r-topbar">
        <span className="r-topbar-logo">Citado</span>
        <div className="r-topbar-meta">
          <div>{d.negocio}</div>
          <div>{data}</div>
        </div>
      </div>

      <div className="r-wrap">

        {/* ── Hero ── */}
        <section className="r-hero">
          <h1>{d.negocio}</h1>
          <p>{fraseSimples}</p>
        </section>

        {/* ── 3 Cartões de número ── */}
        <div className="r-stats">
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

        <div className="r-stack">

          {/* ── Presença por categoria ── */}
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

          {/* ── Concorrentes + Sites em 2 colunas no desktop ── */}
          {(concorrentes.length > 0 || sites.length > 0) && (
            <div className="r-two">
              {/* Quem aparece no lugar */}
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

              {/* Sites */}
              {sites.length > 0 && (
                <div className="r-card">
                  <span className="r-label">De onde a IA tirou isso</span>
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

          {/* ── Próximas ações ── */}
          <div className="r-card">
            <span className="r-label">O que fazer esta semana</span>
            {ACOES.map((a, i) => (
              <div key={i} className="r-action-row">
                <div className="r-action-dot" />
                <div>
                  <div className="r-action-title">{a.titulo}</div>
                  <div className="r-action-esforco">Esforço: {a.esforco} · {a.detalhe}</div>
                </div>
              </div>
            ))}
            <button className="r-pill">Quero melhorar minha presença</button>
          </div>

          {/* ── Evolução (1ª medição) ── */}
          <div className="r-card r-evo">
            <span className="r-label">Evolução da nota</span>
            <p>Esta é a primeira medição.<br />Vamos medir de novo daqui a 7 dias para acompanhar a evolução.</p>
          </div>

        </div>{/* /r-stack */}

        {/* ── Rodapé ── */}
        <footer className="r-footer">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
          </svg>
          <span>
            Amostra feita por inteligência artificial; não é exatamente o que cada pessoa vê no ChatGPT — cada usuário tem histórico, localização e modelo diferentes.
          </span>
        </footer>

      </div>{/* /r-wrap */}
    </>
  );
}
