// app/r/[token]/page.tsx
// Página de relatório — roda NO SERVIDOR (Next.js Server Component).
// O navegador nunca vê as credenciais do Upstash; só recebe o HTML pronto.

import { notFound } from "next/navigation";
import { buscarPorToken } from "../../../lib/redis";

export const dynamic = "force-dynamic"; // nunca cacheia: sempre lê o dado mais recente

const ACOES = [
  {
    titulo: "Perfil da Empresa no Google",
    descricao: 'Reivindique e preencha 100% do perfil em business.google.com. As IAs lêem avaliações e dados do Google para montar as respostas.',
  },
  {
    titulo: "Peça avaliações reais",
    descricao: "Avaliações recentes e respondidas aumentam a credibilidade do negócio nas fontes que as IAs consultam.",
  },
  {
    titulo: "Crie uma página de Perguntas Frequentes",
    descricao: "Uma página no seu site com as dúvidas mais comuns faz a IA encontrar e citar seu negócio ao responder perguntas parecidas.",
  },
];

export default async function Relatorio({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const d = await buscarPorToken(token);
  if (!d) notFound();

  const citados = d.resultados.filter((r) => r.citado).length;
  const total = d.resultados.length;
  const porcentagem = Math.round((citados / total) * 100);
  const data = new Date(d.criadoEm).toLocaleDateString("pt-BR");

  // Agrega todas as fontes únicas consultadas em todas as perguntas
  const todasFontes = [...new Set(d.resultados.flatMap((r) => r.fontes))].slice(0, 15);

  return (
    <main>
      <p style={{ color: "#666", fontSize: 13, marginBottom: 4 }}>Relatório gerado em {data}</p>
      <h1 style={{ margin: "0 0 4px" }}>{d.negocio}</h1>
      <p style={{ color: "#555", margin: "0 0 24px" }}>{d.categoria} · {d.cidade}</p>

      {/* Aviso obrigatório */}
      <div style={{ background: "#fff8e1", border: "1px solid #ffe082", borderRadius: 8, padding: "12px 16px", marginBottom: 24, fontSize: 13 }}>
        ⚠️ Esta é uma <strong>amostra feita pela API</strong>. Não é exatamente o que cada pessoa vê no ChatGPT — cada usuário tem histórico, localização e modelo diferentes.
      </div>

      {/* Nota */}
      <div style={{ background: "#f5f5f5", borderRadius: 8, padding: "16px 20px", marginBottom: 24 }}>
        <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1 }}>{porcentagem}<span style={{ fontSize: 24 }}>%</span></div>
        <div style={{ color: "#555", marginTop: 4 }}>
          Citado em <strong>{citados} de {total}</strong> perguntas testadas
        </div>
      </div>

      {/* Resultados por pergunta */}
      <h2 style={{ fontSize: 16, marginBottom: 12 }}>Perguntas testadas</h2>
      <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 32, fontSize: 14 }}>
        <tbody>
          {d.resultados.map((r, i) => (
            <tr key={i} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: "8px 4px", color: r.citado ? "#2e7d32" : "#c62828" }}>
                {r.citado ? "✅" : "❌"}
              </td>
              <td style={{ padding: "8px 4px" }}>{r.pergunta}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Sites consultados */}
      {todasFontes.length > 0 && (
        <>
          <h2 style={{ fontSize: 16, marginBottom: 12 }}>Sites que a IA consultou</h2>
          <ul style={{ paddingLeft: 20, marginBottom: 32, fontSize: 13 }}>
            {todasFontes.map((url, i) => (
              <li key={i} style={{ marginBottom: 6 }}>
                <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: "#1a73e8", wordBreak: "break-all" }}>
                  {url}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* 3 ações */}
      <h2 style={{ fontSize: 16, marginBottom: 12 }}>3 ações para melhorar</h2>
      <ol style={{ paddingLeft: 20, marginBottom: 32 }}>
        {ACOES.map((a, i) => (
          <li key={i} style={{ marginBottom: 12 }}>
            <strong>{a.titulo}</strong>
            <br />
            <span style={{ color: "#555", fontSize: 14 }}>{a.descricao}</span>
          </li>
        ))}
      </ol>

      <p style={{ color: "#999", fontSize: 12, borderTop: "1px solid #eee", paddingTop: 16 }}>
        Citado · GEO para negócios locais brasileiros
      </p>
    </main>
  );
}
