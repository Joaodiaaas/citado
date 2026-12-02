"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import { signIn } from "next-auth/react";

type Tab = "entrar" | "criar";

const CSS = `
  *, *::before, *::after { box-sizing: border-box; }

  .l-page {
    display: grid;
    grid-template-columns: 1fr 1fr;
    min-height: 100dvh;
  }
  @media (max-width: 720px) { .l-page { grid-template-columns: 1fr; } }

  /* ── Coluna esquerda ── */
  .l-form-col {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 56px max(40px, env(safe-area-inset-left,0px));
    padding-right: max(40px, env(safe-area-inset-right,0px));
    background: var(--bg);
  }
  @media (max-width: 720px) { .l-form-col { padding: 40px 20px; } }
  .l-inner { width: 100%; max-width: 380px; }

  .l-logo {
    font-weight: 700; font-size: 20px; color: var(--primary);
    letter-spacing: -.02em; margin-bottom: 36px;
  }

  /* abas */
  .l-tabs {
    display: flex; gap: 0; margin-bottom: 28px;
    border-bottom: 2px solid var(--border);
  }
  .l-tab {
    flex: 1; padding: 10px 0; font-size: 15px; font-weight: 600;
    color: var(--muted); background: none; border: none;
    cursor: pointer; font-family: var(--text-body);
    border-bottom: 2px solid transparent; margin-bottom: -2px;
    transition: color .15s, border-color .15s;
  }
  .l-tab.ativo { color: var(--primary); border-bottom-color: var(--primary); }

  /* animação ao trocar aba */
  .l-view { animation: l-fadein .22s ease both; }
  @keyframes l-fadein {
    from { opacity: 0; transform: translateY(6px); }
    to   { opacity: 1; transform: none; }
  }

  .l-title {
    font-family: var(--text-serif); font-size: 24px; font-weight: 400;
    color: var(--fg); margin-bottom: 4px; text-wrap: balance; line-height: 1.2;
  }
  .l-sub { font-size: 14px; color: var(--muted); margin-bottom: 22px; line-height: 1.5; }

  /* campos */
  .l-field { margin-bottom: 14px; }
  .l-label {
    display: block; font-size: 11.5px; font-weight: 600; text-transform: uppercase;
    letter-spacing: .05em; color: var(--fg); margin-bottom: 6px;
  }
  .l-inp-wrap { position: relative; }
  .l-input {
    width: 100%; font-size: 16px; font-family: var(--text-body); color: var(--fg);
    background: var(--surface); border: 1.5px solid var(--border); border-radius: 9px;
    padding: 11px 14px; outline: none; -webkit-appearance: none;
    transition: border-color .15s;
  }
  .l-input:focus  { border-color: var(--primary); }
  .l-input.l-rinp { padding-right: 44px; }
  .l-eye {
    position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
    background: none; border: none; color: var(--muted); cursor: pointer;
    display: flex; align-items: center; padding: 2px;
  }

  .l-select {
    width: 100%; font-size: 16px; font-family: var(--text-body); color: var(--fg);
    background: var(--surface); border: 1.5px solid var(--border); border-radius: 9px;
    padding: 11px 14px; outline: none; -webkit-appearance: none; appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%235C6360' d='M1 1l5 5 5-5'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 14px center;
    transition: border-color .15s;
  }
  .l-select:focus { border-color: var(--primary); }
  .l-forgot { text-align: right; margin: -4px 0 16px; }
  .l-forgot a { font-size: 13px; color: var(--muted); text-decoration: none; }
  .l-forgot a:hover { color: var(--primary); }

  .l-global-err {
    font-size: 13.5px; color: #c0392b; background: #fef2f2;
    border: 1px solid #fecaca; border-radius: 8px;
    padding: 9px 13px; margin-bottom: 12px; line-height: 1.4;
  }
  .l-global-ok {
    font-size: 13.5px; color: #166534; background: #f0fdf4;
    border: 1px solid #bbf7d0; border-radius: 8px;
    padding: 9px 13px; margin-bottom: 12px; line-height: 1.4;
  }

  /* botão principal */
  .l-btn {
    width: 100%; background: var(--primary); color: #fff;
    font-family: var(--text-body); font-size: 16px; font-weight: 600;
    border: none; border-radius: 999px; padding: 13px;
    cursor: pointer; transition: opacity .15s, transform .1s; margin-bottom: 14px;
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .l-btn:hover:not(:disabled) { opacity: .88; }
  .l-btn:active:not(:disabled) { transform: scale(.985); }
  .l-btn:disabled { opacity: .5; cursor: not-allowed; }
  .l-spin {
    width: 15px; height: 15px; border: 2px solid rgba(255,255,255,.3); border-top-color: #fff;
    border-radius: 50%; animation: l-spin .65s linear infinite;
  }
  @keyframes l-spin { to { transform: rotate(360deg); } }

  /* separador "ou" */
  .l-or {
    display: flex; align-items: center; gap: 12px;
    color: var(--muted); font-size: 13px; margin-bottom: 14px;
  }
  .l-or::before, .l-or::after { content: ""; flex: 1; height: 1px; background: var(--border); }

  /* botão Google */
  .l-google {
    width: 100%; background: var(--surface); color: var(--fg);
    border: 1.5px solid var(--border); border-radius: 999px;
    font-family: var(--text-body); font-size: 15px; font-weight: 500;
    padding: 11px; cursor: pointer; transition: background .15s;
    display: flex; align-items: center; justify-content: center; gap: 10px;
    margin-bottom: 20px;
  }
  .l-google:hover { background: var(--border); }

  .l-foot { text-align: center; font-size: 13.5px; color: var(--muted); }
  .l-foot a { color: var(--primary); font-weight: 600; text-decoration: none; }
  .l-foot a:hover { text-decoration: underline; }

  /* view recuperar senha */
  .l-back { font-size: 14px; color: var(--primary); background: none; border: none; cursor: pointer; font-family: var(--text-body); padding: 0; margin-bottom: 24px; display: flex; align-items: center; gap: 6px; }
  .l-back:hover { text-decoration: underline; }

  /* ── Coluna direita: arte ── */
  .l-vis-col {
    background: var(--primary); position: relative; overflow: hidden;
    display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
    padding-bottom: 48px;
  }
  @media (max-width: 720px) { .l-vis-col { order: -1; min-height: 160px; padding-bottom: 20px; } }
  .l-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  .l-vis-text { position: relative; z-index: 1; text-align: center; padding: 0 24px; }
  .l-vis-h {
    font-family: var(--text-serif); font-size: clamp(20px, 2.4vw, 30px);
    font-weight: 400; color: rgba(255,255,255,.92);
    line-height: 1.2; text-wrap: balance; margin-bottom: 8px;
  }
  .l-vis-s { font-size: 12.5px; color: rgba(255,255,255,.4); letter-spacing: .07em; text-transform: uppercase; }
  @media (max-width: 720px) { .l-vis-s { display: none; } }
`;

export default function Login() {
  const [tab, setTab]           = useState<Tab>("entrar");
  // login
  const [contato, setContato]   = useState("");
  const [senha, setSenha]       = useState("");
  const [senhaVis, setSenhaVis] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [erro, setErro]         = useState("");
  // criar conta
  const [cadNegocio, setCadNegocio]   = useState("");
  const [cadCidade, setCadCidade]     = useState("");
  const [cadCat, setCadCat]           = useState("");
  const [cadContato, setCadContato]   = useState("");
  const [cadSenha, setCadSenha]       = useState("");
  const [cadConf, setCadConf]         = useState("");
  const [cadVis, setCadVis]           = useState(false);
  const [cadLoading, setCadLoading]   = useState(false);
  const [cadErro, setCadErro]         = useState("");
  const [cadOk, setCadOk]             = useState(false);
  // recuperar senha
  const [mostraRec, setMostraRec]   = useState(false);
  const [recContato, setRecContato] = useState("");
  const [recLoading, setRecLoading] = useState(false);
  const [recOk, setRecOk]           = useState(false);

  const cvsRef = useRef<HTMLCanvasElement>(null);

  // ── Canvas ──
  useEffect(() => {
    const cvs = cvsRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, cx = 0, cy = 0;
    let dots: { x: number; y: number; r: number; a: number }[] = [];
    let rings: { r: number; a: number; speed: number }[] = [];
    let raf: number;

    function resize() {
      w = cvs!.offsetWidth; h = cvs!.offsetHeight;
      cvs!.width = w; cvs!.height = h;
      cx = w / 2; cy = h / 2;
      dots = [];
      const n = Math.floor(w * h / 9000);
      for (let i = 0; i < n; i++)
        dots.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.4 + .4, a: Math.random() * .35 + .07 });
    }

    function addRing() {
      if (rings.length < 4) rings.push({ r: 2, a: .7, speed: .55 + Math.random() * .5 });
    }
    const int = setInterval(addRing, 2600);
    setTimeout(addRing, 300);

    function frame() {
      ctx!.fillStyle = "#194D38"; ctx!.fillRect(0, 0, w, h);
      const max = Math.hypot(cx, cy) * 1.1;
      for (let r = 50; r < max; r += 80) {
        ctx!.beginPath(); ctx!.arc(cx, cy, r, 0, Math.PI * 2);
        ctx!.strokeStyle = "rgba(255,255,255,.055)"; ctx!.lineWidth = 1; ctx!.stroke();
      }
      ctx!.strokeStyle = "rgba(255,255,255,.055)"; ctx!.lineWidth = 1;
      [0, Math.PI / 4, Math.PI / 2, Math.PI * 3 / 4].forEach(a => {
        ctx!.beginPath();
        ctx!.moveTo(cx + Math.cos(a) * max, cy + Math.sin(a) * max);
        ctx!.lineTo(cx - Math.cos(a) * max, cy - Math.sin(a) * max);
        ctx!.stroke();
      });
      rings = rings.filter(r => r.a > 0);
      rings.forEach(ring => {
        ctx!.beginPath(); ctx!.arc(cx, cy, ring.r, 0, Math.PI * 2);
        ctx!.strokeStyle = `rgba(201,232,160,${ring.a.toFixed(3)})`;
        ctx!.lineWidth = 1.5; ctx!.stroke();
        ring.r += ring.speed * 2.2; ring.a -= .01;
      });
      dots.forEach(d => {
        ctx!.beginPath(); ctx!.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(255,255,255,${d.a})`; ctx!.fill();
      });
      ctx!.beginPath(); ctx!.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx!.fillStyle = "rgba(201,232,160,.95)"; ctx!.fill();
      raf = requestAnimationFrame(frame);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(cvs); resize(); frame();
    return () => { cancelAnimationFrame(raf); clearInterval(int); ro.disconnect(); };
  }, []);

  const CATEGORIAS = [
    "dentista", "médico", "advogado", "contador", "psicólogo",
    "restaurante", "pizzaria", "lanchonete", "padaria", "cafeteria",
    "academia", "salão de beleza", "barbearia", "clínica estética",
    "mecânico", "elétrica automotiva", "oficina",
    "farmácia", "pet shop", "escola", "outros",
  ];

  function trocaTab(t: Tab) {
    setTab(t); setErro(""); setCadErro(""); setMostraRec(false); setRecOk(false); setCadOk(false);
  }

  // ── Login ──
  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!contato.trim()) { setErro("Digite seu WhatsApp ou e-mail."); return; }
    setLoading(true); setErro("");
    try {
      const res = await fetch("/api/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contato, senha }),
      });
      const data = await res.json() as { ok?: boolean; token?: string; erro?: string };
      if (data.ok && data.token) {
        try { localStorage.setItem("citado_token", data.token); } catch {}
        window.location.href = `/r/${data.token}`;
      } else {
        setErro(data.erro ?? "Não encontramos seu relatório.");
      }
    } catch { setErro("Sem conexão. Tente de novo."); }
    finally { setLoading(false); }
  }

  // ── Criar conta ──
  async function handleCriar(e: FormEvent) {
    e.preventDefault();
    if (!cadNegocio.trim()) { setCadErro("Digite o nome do negócio."); return; }
    if (!cadCidade.trim()) { setCadErro("Digite a cidade."); return; }
    if (!cadCat) { setCadErro("Selecione o tipo de negócio."); return; }
    if (!cadContato.trim()) { setCadErro("Digite seu WhatsApp ou e-mail."); return; }
    if (!cadSenha.trim()) { setCadErro("Crie uma senha."); return; }
    if (cadSenha.length < 4) { setCadErro("Senha muito curta (mínimo 4 caracteres)."); return; }
    if (cadSenha !== cadConf) { setCadErro("As senhas não coincidem."); return; }
    setCadLoading(true); setCadErro("");
    try {
      // 1. Solicita o diagnóstico e obtém o token
      const r1 = await fetch("/api/solicitar", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ negocio: cadNegocio, cidade: cadCidade, categoria: cadCat, contato: cadContato }),
      });
      const d1 = await r1.json() as { token?: string; erro?: string };
      if (!d1.token) { setCadErro(d1.erro ?? "Erro ao criar solicitação."); setCadLoading(false); return; }

      // 2. Cria a conta com senha vinculada ao token
      const r2 = await fetch("/api/criar-conta", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contato: cadContato, senha: cadSenha, token: d1.token }),
      });
      const d2 = await r2.json() as { ok?: boolean; erro?: string };
      if (!d2.ok) { setCadErro(d2.erro ?? "Erro ao criar conta."); setCadLoading(false); return; }

      setCadOk(true);
      try { localStorage.setItem("citado_token", d1.token); } catch {}
      setTimeout(() => { window.location.href = `/r/${d1.token}`; }, 1600);
    } catch { setCadErro("Sem conexão. Tente de novo."); }
    finally { setCadLoading(false); }
  }

  // ── Recuperar senha ──
  async function handleRec(e: FormEvent) {
    e.preventDefault();
    setRecLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setRecLoading(false); setRecOk(true);
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="l-page">

        {/* ── Formulário ── */}
        <div className="l-form-col">
          <div className="l-inner">
            <div className="l-logo">Citado</div>

            {/* ── RECUPERAR SENHA (sobrepõe as abas) ── */}
            {mostraRec ? (
              <div className="l-view">
                <button className="l-back" onClick={() => { setMostraRec(false); setRecOk(false); }}>
                  ← Voltar
                </button>
                <h1 className="l-title">Recuperar acesso</h1>
                <p className="l-sub">Informe seu contato e entramos em breve com as instruções.</p>
                {recOk ? (
                  <div className="l-global-ok">
                    Pedido recebido! Vamos entrar em contato pelo WhatsApp ou e-mail informado.
                  </div>
                ) : (
                  <form onSubmit={handleRec} noValidate>
                    <div className="l-field">
                      <label className="l-label">WhatsApp ou e-mail</label>
                      <input className="l-input" type="text" placeholder="(31) 99999-9999 ou voce@email.com"
                        value={recContato} onChange={e => setRecContato(e.target.value)} autoFocus />
                    </div>
                    <button type="submit" className="l-btn" disabled={recLoading}>
                      {recLoading ? <><span className="l-spin" /> Enviando…</> : "Enviar"}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <>
                {/* abas */}
                <div className="l-tabs">
                  <button className={`l-tab${tab === "entrar" ? " ativo" : ""}`} onClick={() => trocaTab("entrar")}>Entrar</button>
                  <button className={`l-tab${tab === "criar"  ? " ativo" : ""}`} onClick={() => trocaTab("criar")}>Criar conta</button>
                </div>

                {/* ── ABA: ENTRAR ── */}
                {tab === "entrar" && (
                  <div className="l-view">
                    <h1 className="l-title">Bem-vindo de volta</h1>
                    <p className="l-sub">Acesse seu relatório de visibilidade</p>

                    <form onSubmit={handleLogin} noValidate>
                      <div className="l-field">
                        <label className="l-label" htmlFor="inp-ct">WhatsApp ou e-mail</label>
                        <input id="inp-ct" className="l-input" type="text"
                          placeholder="(31) 99999-9999 ou voce@email.com"
                          value={contato} onChange={e => { setContato(e.target.value); setErro(""); }}
                          autoComplete="email" />
                      </div>
                      <div className="l-field">
                        <label className="l-label" htmlFor="inp-pass">Senha</label>
                        <div className="l-inp-wrap">
                          <input id="inp-pass" className="l-input l-rinp"
                            type={senhaVis ? "text" : "password"} placeholder="••••••••"
                            value={senha} onChange={e => { setSenha(e.target.value); setErro(""); }}
                            autoComplete="current-password" />
                          <button type="button" className="l-eye" onClick={() => setSenhaVis(v => !v)} aria-label="Ver senha">
                            {senhaVis
                              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                              : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            }
                          </button>
                        </div>
                      </div>

                      <div className="l-forgot">
                        <a href="#" onClick={e => { e.preventDefault(); setMostraRec(true); }}>Esqueci minha senha</a>
                      </div>

                      {erro && <div className="l-global-err">{erro}</div>}

                      <button type="submit" className="l-btn" disabled={loading}>
                        {loading ? <><span className="l-spin" /> Entrando…</> : "Entrar"}
                      </button>
                    </form>

                    <div className="l-or">ou</div>
                    <button type="button" className="l-google"
                      onClick={() => signIn("google", { callbackUrl: "/auth/google-redirect" })}>
                      <svg width="18" height="18" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Entrar com Google
                    </button>

                    <p className="l-foot">Novo por aqui? <a href="/#form">Pedir diagnóstico grátis</a></p>
                  </div>
                )}

                {/* ── ABA: CRIAR CONTA ── */}
                {tab === "criar" && (
                  <div className="l-view">
                    <h1 className="l-title">Solicitar diagnóstico grátis</h1>
                    <p className="l-sub">Preencha os dados do seu negócio e crie seu acesso</p>

                    {cadOk ? (
                      <div className="l-global-ok">
                        ✓ Pronto! Seu diagnóstico foi solicitado. Redirecionando…
                      </div>
                    ) : (
                      <form onSubmit={handleCriar} noValidate>
                        <div className="l-field">
                          <label className="l-label" htmlFor="cad-neg">Nome do negócio</label>
                          <input id="cad-neg" className="l-input" type="text"
                            placeholder="Ex: Clínica Sorriso"
                            value={cadNegocio} onChange={e => { setCadNegocio(e.target.value); setCadErro(""); }} />
                        </div>
                        <div className="l-field">
                          <label className="l-label" htmlFor="cad-cid">Cidade</label>
                          <input id="cad-cid" className="l-input" type="text"
                            placeholder="Ex: Belo Horizonte"
                            value={cadCidade} onChange={e => { setCadCidade(e.target.value); setCadErro(""); }} />
                        </div>
                        <div className="l-field">
                          <label className="l-label" htmlFor="cad-cat">Tipo de negócio</label>
                          <select id="cad-cat" className="l-select"
                            value={cadCat} onChange={e => { setCadCat(e.target.value); setCadErro(""); }}>
                            <option value="">Selecione...</option>
                            {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        <div className="l-field">
                          <label className="l-label" htmlFor="cad-ct">WhatsApp ou e-mail</label>
                          <input id="cad-ct" className="l-input" type="text"
                            placeholder="(31) 99999-9999 ou voce@email.com"
                            value={cadContato} onChange={e => { setCadContato(e.target.value); setCadErro(""); }}
                            autoComplete="email" />
                        </div>
                        <div className="l-field">
                          <label className="l-label" htmlFor="cad-pass">Criar senha</label>
                          <div className="l-inp-wrap">
                            <input id="cad-pass" className="l-input l-rinp"
                              type={cadVis ? "text" : "password"} placeholder="Mínimo 4 caracteres"
                              value={cadSenha} onChange={e => { setCadSenha(e.target.value); setCadErro(""); }}
                              autoComplete="new-password" />
                            <button type="button" className="l-eye" onClick={() => setCadVis(v => !v)} aria-label="Ver senha">
                              {cadVis
                                ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                                : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                              }
                            </button>
                          </div>
                        </div>
                        <div className="l-field">
                          <label className="l-label" htmlFor="cad-conf">Confirmar senha</label>
                          <input id="cad-conf" className="l-input"
                            type="password" placeholder="Repita a senha"
                            value={cadConf} onChange={e => { setCadConf(e.target.value); setCadErro(""); }}
                            autoComplete="new-password" />
                        </div>

                        {cadErro && <div className="l-global-err">{cadErro}</div>}

                        <button type="submit" className="l-btn" disabled={cadLoading}>
                          {cadLoading ? <><span className="l-spin" /> Enviando…</> : "Solicitar diagnóstico grátis"}
                        </button>
                      </form>
                    )}

                    <p className="l-foot">Já tem conta? <a href="#" onClick={e => { e.preventDefault(); trocaTab("entrar"); }}>Entrar</a></p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* ── Arte ── */}
        <div className="l-vis-col">
          <canvas ref={cvsRef} className="l-canvas" />
          <div className="l-vis-text">
            <p className="l-vis-h">Seja encontrado<br />quando importa</p>
            <p className="l-vis-s">GEO · Generative Engine Optimization</p>
          </div>
        </div>

      </div>
    </>
  );
}
