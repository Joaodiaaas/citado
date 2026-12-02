"use client";

import { useState, useEffect, type FormEvent } from "react";

const CATEGORIAS = [
  "dentista", "médico", "advogado", "contador", "psicólogo",
  "restaurante", "pizzaria", "lanchonete", "padaria", "cafeteria",
  "academia", "salão de beleza", "barbearia", "clínica estética",
  "mecânico", "elétrica automotiva", "oficina",
  "farmácia", "pet shop", "escola", "outros",
];

const CSS = `
  *, *::before, *::after { box-sizing: border-box; }

  /* ── Nav ── */
  .lp-nav {
    position: sticky; top: 0; z-index: 10;
    background: var(--bg); border-bottom: 1px solid var(--border);
    padding: 14px max(24px, env(safe-area-inset-left, 0px));
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
  }
  .lp-logo { font-weight: 700; font-size: 17px; color: var(--primary); letter-spacing: -.02em; }
  .lp-nav-badge {
    font-size: 13px; font-weight: 600; color: var(--fg);
    background: var(--lime-bg); padding: 4px 12px; border-radius: 999px;
    white-space: nowrap;
  }
  .lp-nav-link {
    font-size: 13px; font-weight: 600; color: #fff;
    background: var(--primary); padding: 6px 14px; border-radius: 999px;
    white-space: nowrap; text-decoration: none;
  }
  .lp-nav-link:hover { opacity: .88; }

  /* ── Hero ── */
  .lp-hero {
    background: var(--primary);
    padding: 72px max(24px, env(safe-area-inset-left, 0px)) 64px;
  }
  .lp-hero-inner { max-width: 720px; margin: 0 auto; }
  .lp-hero-label {
    font-size: 12px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    color: rgba(255,255,255,.5); margin-bottom: 20px;
  }
  .lp-hero h1 {
    font-family: var(--text-serif); font-weight: 400; line-height: 1.1;
    font-size: clamp(32px, 7vw, 54px); color: #fff; margin-bottom: 20px;
  }
  .lp-hero-sub {
    font-size: 19px; color: rgba(255,255,255,.75); line-height: 1.6;
    max-width: 540px; margin-bottom: 36px;
  }
  .lp-hero-cta {
    display: inline-block; background: var(--lime-bg); color: var(--fg);
    font-size: 17px; font-weight: 700; padding: 14px 32px; border-radius: 999px;
    border: none; cursor: pointer; font-family: var(--text-body);
    text-decoration: none; letter-spacing: -.01em;
    transition: opacity .15s;
  }
  .lp-hero-cta:hover { opacity: .88; }
  .lp-hero-note { margin-top: 14px; font-size: 15px; color: rgba(255,255,255,.4); }

  /* ── Stats band ── */
  .lp-band { background: var(--surface); border-bottom: 1px solid var(--border); }
  .lp-band-inner {
    max-width: 720px; margin: 0 auto;
    padding: 0 max(24px, env(safe-area-inset-left, 0px));
    display: flex; justify-content: space-around;
  }
  .lp-stat { padding: 28px 16px; text-align: center; }
  .lp-stat-num { font-family: var(--text-serif); font-size: 40px; color: var(--primary); line-height: 1; }
  .lp-stat-txt { font-size: 15px; color: var(--muted); margin-top: 4px; }
  @media (max-width: 480px) {
    .lp-band-inner { flex-direction: column; }
    .lp-stat { padding: 18px 16px; border-bottom: 1px solid var(--border); }
    .lp-stat:last-child { border-bottom: none; }
  }

  /* ── Seção genérica ── */
  .lp-sec { padding: 64px max(24px, env(safe-area-inset-left, 0px)); }
  .lp-sec-inner { max-width: 720px; margin: 0 auto; }
  .lp-sec-label {
    font-size: 12px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
    color: var(--muted); margin-bottom: 32px;
  }

  /* ── Como funciona ── */
  .lp-sec-como { background: var(--bg); }
  .lp-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  @media (max-width: 600px) { .lp-steps { grid-template-columns: 1fr; } }
  .lp-step {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 8px; padding: 24px 20px;
  }
  .lp-step-num {
    width: 32px; height: 32px; border-radius: 50%; background: var(--lime-bg);
    color: var(--fg); font-weight: 700; font-size: 15px;
    display: flex; align-items: center; justify-content: center; margin-bottom: 16px;
  }
  .lp-step-title { font-size: 17px; font-weight: 600; color: var(--fg); margin-bottom: 8px; line-height: 1.3; }
  .lp-step-text { font-size: 15px; color: var(--muted); line-height: 1.6; }

  /* ── Preview do produto ── */
  .lp-sec-preview { background: var(--surface); border-top: 1px solid var(--border); }
  .lp-preview-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center;
  }
  @media (max-width: 700px) { .lp-preview-grid { grid-template-columns: 1fr; gap: 32px; } }

  .lp-feats { display: flex; flex-direction: column; gap: 0; }
  .lp-feat { display: flex; gap: 14px; align-items: flex-start; padding: 14px 0; border-bottom: 1px solid var(--border); }
  .lp-feat:first-child { padding-top: 0; }
  .lp-feat:last-child { border-bottom: none; padding-bottom: 0; }
  .lp-feat-dot { width: 8px; height: 8px; background: var(--primary); border-radius: 50%; flex-shrink: 0; margin-top: 7px; }
  .lp-feat-title { font-size: 17px; font-weight: 600; color: var(--fg); margin-bottom: 2px; }
  .lp-feat-sub { font-size: 15px; color: var(--muted); line-height: 1.5; }

  /* Mock do relatório */
  .lp-mock {
    background: var(--bg); border: 1px solid var(--border); border-radius: 10px;
    overflow: hidden;
  }
  .lp-mock-header {
    background: var(--surface); border-bottom: 1px solid var(--border);
    padding: 10px 16px; display: flex; justify-content: space-between; align-items: center;
  }
  .lp-mock-logo { font-weight: 700; font-size: 13px; color: var(--primary); letter-spacing: -.02em; }
  .lp-mock-neg { font-size: 12px; color: var(--muted); }
  .lp-mock-body { padding: 16px; display: flex; flex-direction: column; gap: 16px; }

  .lp-mock-cards { display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; }
  .lp-mock-card { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 12px 14px; }
  .lp-mock-card-label { font-size: 11px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
  .lp-mock-card-num { font-family: var(--text-serif); font-size: 28px; color: var(--primary); line-height: 1; }
  .lp-mock-card-num span { font-size: 13px; color: var(--muted); font-family: var(--text-body); }

  .lp-mock-section { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 14px; }
  .lp-mock-section-label { font-size: 11px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase; color: var(--muted); margin-bottom: 12px; }
  .lp-mock-bar-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
  .lp-mock-bar-row:last-child { margin-bottom: 0; }
  .lp-mock-bar-label { font-size: 13px; color: var(--fg); min-width: 56px; }
  .lp-mock-bar-track { flex: 1; background: var(--border); border-radius: 3px; height: 6px; overflow: hidden; }
  .lp-mock-bar-fill { height: 100%; background: var(--primary); border-radius: 3px; }
  .lp-mock-bar-pct { font-size: 13px; font-weight: 600; color: var(--fg); min-width: 34px; text-align: right; }

  /* ── Formulário ── */
  .lp-sec-form { background: var(--bg); border-top: 1px solid var(--border); }
  .lp-form-wrap { max-width: 480px; margin: 0 auto; }
  .lp-form-titulo {
    font-family: var(--text-serif); font-size: 32px; font-weight: 400;
    color: var(--fg); margin-bottom: 8px;
  }
  .lp-form-sub { font-size: 17px; color: var(--muted); margin-bottom: 28px; }
  .lp-form {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 10px; padding: 28px 24px;
    display: flex; flex-direction: column; gap: 18px;
  }
  .lp-field { display: flex; flex-direction: column; gap: 6px; }
  .lp-label { font-size: 14px; font-weight: 600; color: var(--fg); }
  .lp-input, .lp-select {
    font-size: 17px; font-family: var(--text-body); color: var(--fg);
    background: var(--bg); border: 1px solid var(--border); border-radius: 7px;
    padding: 11px 14px; width: 100%; outline: none; transition: border-color .15s;
  }
  .lp-input:focus, .lp-select:focus { border-color: var(--primary); }
  .lp-input::placeholder { color: var(--muted); }
  .lp-btn {
    width: 100%; background: var(--primary); color: #fff;
    font-size: 17px; font-weight: 600; font-family: var(--text-body);
    border: none; border-radius: 999px; padding: 14px 24px;
    cursor: pointer; letter-spacing: -.01em; transition: opacity .15s;
  }
  .lp-btn:hover:not(:disabled) { opacity: .88; }
  .lp-btn:disabled { opacity: .6; cursor: not-allowed; }
  .lp-erro { font-size: 15px; color: #c0392b; margin-top: -8px; }
  .lp-ok { text-align: center; padding: 40px 20px; }
  .lp-ok-check {
    width: 48px; height: 48px; border-radius: 50%; background: var(--lime-bg);
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 16px;
  }
  .lp-ok h2 { font-family: var(--text-serif); font-size: 28px; font-weight: 400; margin-bottom: 10px; }
  .lp-ok p { font-size: 17px; color: var(--muted); line-height: 1.6; }

  /* ── Footer ── */
  .lp-footer {
    background: var(--fg); color: rgba(255,255,255,.45);
    padding: 28px max(24px, env(safe-area-inset-left, 0px));
    display: flex; justify-content: space-between; align-items: center;
    gap: 16px; flex-wrap: wrap; font-size: 14px;
  }
  .lp-footer-logo { font-weight: 700; font-size: 15px; color: #fff; letter-spacing: -.02em; flex-shrink: 0; }

  /* ── Botão Google ── */
  .lp-btn-google {
    display: flex; align-items: center; justify-content: center; gap: 10px;
    width: 100%; background: #fff; color: #3c4043;
    font-size: 16px; font-weight: 500; font-family: var(--text-body);
    border: 1px solid var(--border); border-radius: 999px; padding: 12px 24px;
    cursor: pointer; transition: background .15s;
  }
  .lp-btn-google:hover { background: #f8f9fa; }
  .lp-nav-google {
    font-size: 13px; font-weight: 600; color: var(--fg);
    background: var(--surface); border: 1px solid var(--border);
    padding: 6px 14px; border-radius: 999px;
    cursor: pointer; white-space: nowrap; font-family: var(--text-body);
  }
  .lp-nav-google:hover { background: var(--border); }

  /* ── Modal de login ── */
  .lp-login-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,.45);
    display: flex; align-items: center; justify-content: center;
    z-index: 100; padding: 20px;
  }
  .lp-login-modal {
    background: var(--bg); border: 1px solid var(--border);
    border-radius: 14px; padding: 32px 28px;
    width: 100%; max-width: 400px;
    display: flex; flex-direction: column; gap: 18px;
  }
  .lp-login-header { display: flex; align-items: center; justify-content: space-between; }
  .lp-login-titulo { font-family: var(--text-serif); font-size: 24px; font-weight: 700; color: var(--fg); margin: 0; }
  .lp-login-fechar {
    background: none; border: none; font-size: 22px; color: var(--muted);
    cursor: pointer; padding: 0; line-height: 1;
  }
  .lp-login-sub { font-size: 15px; color: var(--muted); margin: -8px 0 0; line-height: 1.5; }
  .lp-login-erro { font-size: 14px; color: #c0392b; margin: -8px 0 0; }
  .lp-sem-relatorio {
    text-align: center; padding: 12px 20px;
    background: #fff3cd; border: 1px solid #ffc107; border-radius: 8px;
    font-size: 15px; color: #856404;
  }
  .lp-ou { text-align: center; color: var(--muted); font-size: 14px; position: relative; }
  .lp-ou::before, .lp-ou::after {
    content: ""; display: inline-block; vertical-align: middle;
    width: 80px; height: 1px; background: var(--border); margin: 0 12px;
  }
`;

export default function Home() {
  const [form, setForm] = useState({ negocio: "", cidade: "", categoria: "", contato: "" });
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");
  const [tokenSalvo, setTokenSalvo] = useState<string | null>(null);
  const [semRelatorio, setSemRelatorio] = useState(false);
  const [loginAberto, setLoginAberto] = useState(false);
  const [loginContato, setLoginContato] = useState("");
  const [loginSenha, setLoginSenha] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginErro, setLoginErro] = useState("");

  // Se o cliente já tem um relatório salvo, redireciona direto para ele
  useEffect(() => {
    try {
      const token = localStorage.getItem("citado_token");
      if (token) {
        setTokenSalvo(token);
        window.location.href = `/r/${token}`;
      }
    } catch { /* localStorage bloqueado em modo privado */ }

    // Verifica se veio do fluxo Google sem relatório vinculado
    const params = new URLSearchParams(window.location.search);
    if (params.get("sem-relatorio") === "1") setSemRelatorio(true);
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!loginContato.trim()) { setLoginErro("Digite seu WhatsApp ou e-mail."); return; }
    setLoginLoading(true);
    setLoginErro("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contato: loginContato, senha: loginSenha }),
      });
      const data = await res.json() as { ok?: boolean; token?: string; erro?: string };
      if (data.ok && data.token) {
        try { localStorage.setItem("citado_token", data.token); } catch {}
        window.location.href = `/r/${data.token}`;
      } else {
        setLoginErro(data.erro ?? "Não encontramos seu relatório.");
      }
    } catch {
      setLoginErro("Sem conexão. Tente de novo.");
    } finally {
      setLoginLoading(false);
    }
  }

  function set(campo: string, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErro("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.negocio.trim() || !form.cidade.trim() || !form.categoria.trim() || !form.contato.trim()) {
      setErro("Preencha todos os campos antes de continuar.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/solicitar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json() as { ok?: boolean; token?: string; erro?: string };
      if (res.ok && data.token) {
        try { localStorage.setItem("citado_token", data.token); } catch { /* ok */ }
        window.location.href = `/r/${data.token}`;
      } else {
        setErro(data.erro ?? "Algo deu errado. Tente de novo.");
      }
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* ── Modal de login ── */}
      {loginAberto && (
        <div className="lp-login-overlay" onClick={e => { if (e.target === e.currentTarget) setLoginAberto(false); }}>
          <div className="lp-login-modal">
            <div className="lp-login-header">
              <p className="lp-login-titulo">Acessar relatório</p>
              <button className="lp-login-fechar" onClick={() => setLoginAberto(false)}>×</button>
            </div>
            <p className="lp-login-sub">Digite o WhatsApp ou e-mail que você usou no formulário.</p>
            <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="lp-field">
                <label className="lp-label">WhatsApp</label>
                <input
                  className="lp-input"
                  type="tel"
                  placeholder="(31) 99999-9999"
                  value={loginContato}
                  onChange={e => { setLoginContato(e.target.value); setLoginErro(""); }}
                  autoComplete="tel"
                  autoFocus
                />
              </div>
              <div className="lp-field">
                <label className="lp-label">Senha</label>
                <input
                  className="lp-input"
                  type="password"
                  placeholder="••••••••"
                  value={loginSenha}
                  onChange={e => { setLoginSenha(e.target.value); setLoginErro(""); }}
                  autoComplete="current-password"
                />
              </div>
              {loginErro && <p className="lp-login-erro">{loginErro}</p>}
              <button className="lp-btn" type="submit" disabled={loginLoading}>
                {loginLoading ? "Entrando..." : "Entrar →"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Nav ── */}
      <nav className="lp-nav">
        <span className="lp-logo">Citado</span>
        {tokenSalvo
          ? <a href={`/r/${tokenSalvo}`} className="lp-nav-link">Ver meu relatório →</a>
          : <button className="lp-nav-google" onClick={() => setLoginAberto(true)}>Já tenho relatório</button>
        }
      </nav>

      {/* ── Hero ── */}
      <section className="lp-hero">
        <div className="lp-hero-inner">
          <p className="lp-hero-label">GEO · Generative Engine Optimization</p>
          <h1>Seu negócio aparece quando alguém pede uma indicação no ChatGPT?</h1>
          <p className="lp-hero-sub">
            Em 2 horas você recebe um relatório mostrando se o ChatGPT te cita,
            quem aparece no seu lugar e o que fazer esta semana.
          </p>
          <a href="#form" className="lp-hero-cta">Quero meu diagnóstico grátis</a>
          <p className="lp-hero-note">Gratuito · sem cadastro · resultado em até 2 horas</p>
        </div>
      </section>

      {/* ── Stats band ── */}
      <div className="lp-band">
        <div className="lp-band-inner">
          <div className="lp-stat">
            <div className="lp-stat-num">20</div>
            <div className="lp-stat-txt">perguntas por análise</div>
          </div>
          <div className="lp-stat">
            <div className="lp-stat-num">2h</div>
            <div className="lp-stat-txt">para receber o relatório</div>
          </div>
          <div className="lp-stat">
            <div className="lp-stat-num">R$0</div>
            <div className="lp-stat-txt">na primeira análise</div>
          </div>
        </div>
      </div>

      {/* ── Como funciona ── */}
      <section className="lp-sec lp-sec-como">
        <div className="lp-sec-inner">
          <p className="lp-sec-label">Como funciona</p>
          <div className="lp-steps">
            <div className="lp-step">
              <div className="lp-step-num">1</div>
              <div className="lp-step-title">Você preenche o formulário</div>
              <div className="lp-step-text">Nome do negócio, cidade e tipo. Leva menos de um minuto.</div>
            </div>
            <div className="lp-step">
              <div className="lp-step-num">2</div>
              <div className="lp-step-title">A IA faz 20 perguntas reais</div>
              <div className="lp-step-text">As mesmas que seus clientes digitariam no ChatGPT. Registramos se você aparece e em que posição.</div>
            </div>
            <div className="lp-step">
              <div className="lp-step-num">3</div>
              <div className="lp-step-title">Você recebe o relatório</div>
              <div className="lp-step-text">Um link com nota de 0 a 100, quem aparece no seu lugar e 5 ações práticas para melhorar.</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Preview do produto (dois painéis) ── */}
      <section className="lp-sec lp-sec-preview">
        <div className="lp-sec-inner lp-preview-grid">

          {/* Esquerda: funcionalidades */}
          <div className="lp-preview-left">
            <p className="lp-sec-label">O que o relatório mostra</p>
            <div className="lp-feats">
              <div className="lp-feat">
                <div className="lp-feat-dot" />
                <div>
                  <div className="lp-feat-title">Nota de 0 a 100</div>
                  <div className="lp-feat-sub">Calculada pela frequência e posição nas respostas do ChatGPT</div>
                </div>
              </div>
              <div className="lp-feat">
                <div className="lp-feat-dot" />
                <div>
                  <div className="lp-feat-title">Presença por tipo de pergunta</div>
                  <div className="lp-feat-sub">Geral, preço, horário, bairro, serviço — onde você aparece e onde não aparece</div>
                </div>
              </div>
              <div className="lp-feat">
                <div className="lp-feat-dot" />
                <div>
                  <div className="lp-feat-title">Quem aparece no seu lugar</div>
                  <div className="lp-feat-sub">Os concorrentes que a IA cita quando você não está presente</div>
                </div>
              </div>
              <div className="lp-feat">
                <div className="lp-feat-dot" />
                <div>
                  <div className="lp-feat-title">De onde a IA tirou as informações</div>
                  <div className="lp-feat-sub">Os sites que o ChatGPT consultou para montar a resposta</div>
                </div>
              </div>
              <div className="lp-feat">
                <div className="lp-feat-dot" />
                <div>
                  <div className="lp-feat-title">5 ações para esta semana</div>
                  <div className="lp-feat-sub">O que fazer para começar a aparecer nas próximas respostas</div>
                </div>
              </div>
            </div>
          </div>

          {/* Direita: mock do relatório */}
          <div className="lp-preview-right">
            <div className="lp-mock">
              <div className="lp-mock-header">
                <span className="lp-mock-logo">Citado</span>
                <span className="lp-mock-neg">Exemplo de Negócio · 30/11/2026</span>
              </div>
              <div className="lp-mock-body">
                {/* Cards de número */}
                <div className="lp-mock-cards">
                  <div className="lp-mock-card">
                    <div className="lp-mock-card-label">Nota</div>
                    <div className="lp-mock-card-num">72<span>/100</span></div>
                  </div>
                  <div className="lp-mock-card">
                    <div className="lp-mock-card-label">Citações</div>
                    <div className="lp-mock-card-num">58<span>%</span></div>
                  </div>
                  <div className="lp-mock-card">
                    <div className="lp-mock-card-label">Posição</div>
                    <div className="lp-mock-card-num">2<span>º</span></div>
                  </div>
                </div>
                {/* Barras de categoria */}
                <div className="lp-mock-section">
                  <div className="lp-mock-section-label">Presença por tipo de pergunta</div>
                  {[
                    { cat: "geral",   pct: 83 },
                    { cat: "preço",   pct: 50 },
                    { cat: "horário", pct: 25 },
                    { cat: "bairro",  pct: 100 },
                    { cat: "serviço", pct: 40 },
                  ].map((r) => (
                    <div key={r.cat} className="lp-mock-bar-row">
                      <span className="lp-mock-bar-label">{r.cat}</span>
                      <div className="lp-mock-bar-track">
                        <div className="lp-mock-bar-fill" style={{ width: `${r.pct}%` }} />
                      </div>
                      <span className="lp-mock-bar-pct">{r.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── Formulário ── */}
      <section id="form" className="lp-sec lp-sec-form">
        <div className="lp-sec-inner">
          <div className="lp-form-wrap">
            <h2 className="lp-form-titulo">Peça seu diagnóstico</h2>
            <p className="lp-form-sub">Gratuito para o primeiro. Resultado em até 2 horas.</p>

            {semRelatorio && (
              <div className="lp-sem-relatorio" style={{ marginBottom: 20 }}>
                Não encontramos um relatório vinculado ao seu Google. Preencha o formulário para criar um novo.
              </div>
            )}

            {!enviado && (
              <>
                <a href="/login" className="lp-btn-google">
                  <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Já tenho um relatório — entrar com Google
                </a>
                <p className="lp-ou">ou</p>
              </>
            )}

            {enviado ? (
              <div className="lp-form lp-ok">
                <div className="lp-ok-check">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                </div>
                <h2>Recebemos seu pedido!</h2>
                <p>
                  Vamos analisar <strong>{form.negocio}</strong> em {form.cidade}{" "}
                  e mandar o link do relatório para <strong>{form.contato}</strong> em até 2 horas.
                </p>
              </div>
            ) : (
              <form className="lp-form" onSubmit={handleSubmit}>
                <div className="lp-field">
                  <label className="lp-label" htmlFor="negocio">Nome do negócio</label>
                  <input
                    id="negocio" className="lp-input" type="text"
                    placeholder="ex.: Clínica Sorriso"
                    value={form.negocio} onChange={(e) => set("negocio", e.target.value)}
                    autoComplete="organization"
                  />
                </div>

                <div className="lp-field">
                  <label className="lp-label" htmlFor="cidade">Cidade</label>
                  <input
                    id="cidade" className="lp-input" type="text"
                    placeholder="ex.: Lagoa Santa"
                    value={form.cidade} onChange={(e) => set("cidade", e.target.value)}
                    autoComplete="address-level2"
                  />
                </div>

                <div className="lp-field">
                  <label className="lp-label" htmlFor="categoria">Tipo de negócio</label>
                  <select
                    id="categoria" className="lp-select"
                    value={form.categoria} onChange={(e) => set("categoria", e.target.value)}
                  >
                    <option value="">Selecione...</option>
                    {CATEGORIAS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="lp-field">
                  <label className="lp-label" htmlFor="contato">WhatsApp ou e-mail para receber o relatório</label>
                  <input
                    id="contato" className="lp-input" type="text"
                    placeholder="(31) 99999-9999 ou voce@email.com"
                    value={form.contato} onChange={(e) => set("contato", e.target.value)}
                    autoComplete="tel"
                  />
                </div>

                {erro && <p className="lp-erro">{erro}</p>}

                <button className="lp-btn" type="submit" disabled={loading}>
                  {loading ? "Enviando..." : "Quero ver meu diagnóstico grátis"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="lp-footer">
        <span className="lp-footer-logo">Citado</span>
        <span>Amostra feita por inteligência artificial. Resultado pode variar a cada pergunta.</span>
      </footer>
    </>
  );
}
