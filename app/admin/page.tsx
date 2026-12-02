import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { listarSolicitacoes, buscarPorToken } from "../../lib/redis";
import { AdminLogin } from "./AdminLogin";

export const dynamic = "force-dynamic";

function tokenAdmin() {
  const pw = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.NEXTAUTH_SECRET ?? "citado-secret";
  return createHash("sha256").update(pw + secret).digest("hex");
}

const CSS = `
  *, *::before, *::after { box-sizing: border-box; }
  .adm { min-height: 100dvh; background: var(--bg); }
  .adm-nav {
    background: var(--fg); padding: 14px 28px;
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
  }
  .adm-nav-logo { font-weight: 700; font-size: 16px; color: #fff; letter-spacing: -.02em; }
  .adm-nav-sub  { font-size: 13px; color: rgba(255,255,255,.45); margin-top: 1px; }
  .adm-body { max-width: 1100px; margin: 0 auto; padding: 32px 28px; }

  .adm-stats {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 32px;
  }
  @media (max-width: 600px) { .adm-stats { grid-template-columns: 1fr; } }
  .adm-stat {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 8px; padding: 20px 22px;
  }
  .adm-stat-label { font-size: 12px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
  .adm-stat-num { font-family: var(--text-serif); font-size: 40px; color: var(--primary); line-height: 1; }

  .adm-table-wrap {
    background: var(--surface); border: 1px solid var(--border); border-radius: 8px; overflow-x: auto;
  }
  .adm-table { width: 100%; border-collapse: collapse; min-width: 640px; }
  .adm-table th {
    text-align: left; font-size: 12px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase;
    color: var(--muted); padding: 14px 20px; border-bottom: 1px solid var(--border); white-space: nowrap;
  }
  .adm-table td { padding: 14px 20px; border-bottom: 1px solid var(--border); font-size: 15px; color: var(--fg); vertical-align: middle; }
  .adm-table tr:last-child td { border-bottom: none; }
  .adm-table tr:hover td { background: var(--bg); }

  .adm-badge {
    display: inline-block; font-size: 12px; font-weight: 600;
    padding: 3px 10px; border-radius: 999px; white-space: nowrap;
  }
  .adm-badge-ok  { background: var(--lime-bg); color: #1a5c1a; }
  .adm-badge-esp { background: #fff3cd; color: #856404; }

  .adm-link {
    display: inline-block; font-size: 13px; font-weight: 600;
    color: var(--primary); text-decoration: none;
    border: 1px solid var(--primary); border-radius: 999px;
    padding: 4px 12px;
  }
  .adm-link:hover { background: var(--primary); color: #fff; }
  .adm-muted { color: var(--muted); font-size: 14px; }

  .adm-dica {
    margin-top: 24px; padding: 16px 20px;
    background: var(--surface); border: 1px solid var(--border); border-radius: 8px;
    font-size: 14px; color: var(--muted); line-height: 1.6;
  }
  .adm-dica code {
    font-family: monospace; background: var(--bg); border: 1px solid var(--border);
    border-radius: 4px; padding: 1px 6px; font-size: 13px; color: var(--fg);
  }
  .adm-cmd {
    font-family: monospace; font-size: 12px; color: var(--fg);
    background: var(--bg); border: 1px solid var(--border); border-radius: 6px;
    padding: 6px 10px; display: block; white-space: nowrap; overflow-x: auto;
    max-width: 420px;
  }
`;

export default async function Admin() {
  const jar = await cookies();
  const sessao = jar.get("citado_admin")?.value;
  const autenticado = sessao === tokenAdmin();

  if (!autenticado) return <AdminLogin />;

  const solicitacoes = await listarSolicitacoes(100);

  const dados = await Promise.all(
    solicitacoes.map(async (s) => {
      const relatorio = s.token ? await buscarPorToken(s.token) : null;
      return { ...s, status: relatorio?.status ?? null };
    }),
  );

  const total    = dados.length;
  const prontos  = dados.filter((d) => d.status === "pronto").length;
  const espera   = dados.filter((d) => d.status === "aguardando").length;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="adm">
        <nav className="adm-nav">
          <div>
            <div className="adm-nav-logo">Citado · Admin</div>
            <div className="adm-nav-sub">Área restrita</div>
          </div>
        </nav>

        <div className="adm-body">
          <div className="adm-stats">
            <div className="adm-stat">
              <div className="adm-stat-label">Total de clientes</div>
              <div className="adm-stat-num">{total}</div>
            </div>
            <div className="adm-stat">
              <div className="adm-stat-label">Relatórios prontos</div>
              <div className="adm-stat-num">{prontos}</div>
            </div>
            <div className="adm-stat">
              <div className="adm-stat-label">Aguardando análise</div>
              <div className="adm-stat-num">{espera}</div>
            </div>
          </div>

          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Negócio</th>
                  <th>Contato</th>
                  <th>Data</th>
                  <th>Status</th>
                  <th>Relatório</th>
                  <th>Comando para rodar</th>
                </tr>
              </thead>
              <tbody>
                {dados.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", color: "var(--muted)", padding: "40px 20px" }}>
                      Nenhum cliente ainda.
                    </td>
                  </tr>
                )}
                {dados.map((d, i) => {
                  const cmd = d.token
                    ? `npm run diagnostico -- --negocio "${d.negocio}" --cidade "${d.cidade}" --categoria "${d.categoria}" --token ${d.token}`
                    : `npm run diagnostico -- --negocio "${d.negocio}" --cidade "${d.cidade}" --categoria "${d.categoria}"`;
                  return (
                    <tr key={i}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{d.negocio}</div>
                        <div className="adm-muted" style={{ fontSize: 13 }}>{d.cidade} · {d.categoria}</div>
                      </td>
                      <td className="adm-muted">{d.contato}</td>
                      <td className="adm-muted" style={{ whiteSpace: "nowrap" }}>
                        {new Date(d.criadaEm).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                      </td>
                      <td>
                        {d.status === "pronto"
                          ? <span className="adm-badge adm-badge-ok">Pronto</span>
                          : d.status === "aguardando"
                            ? <span className="adm-badge adm-badge-esp">Aguardando</span>
                            : <span className="adm-muted">—</span>
                        }
                      </td>
                      <td>
                        {d.token
                          ? <a className="adm-link" href={`/r/${d.token}`} target="_blank" rel="noopener">Ver →</a>
                          : <span className="adm-muted">sem token</span>
                        }
                      </td>
                      <td>
                        {d.status !== "pronto" && <code className="adm-cmd">{cmd}</code>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="adm-dica">
            Copie o comando da última coluna e rode no terminal da pasta <code>citado</code>.<br />
            Quando terminar, o status muda para <strong>Pronto</strong> e o cliente já pode ver o relatório.
          </div>
        </div>
      </div>
    </>
  );
}
