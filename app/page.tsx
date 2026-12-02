const CSS = `
  *, *::before, *::after { box-sizing: border-box; }

  /* ════════════════════════════════
     HERO (dark green, full viewport)
     ════════════════════════════════ */
  .lp-hero {
    background: #0f2d1e;
    min-height: 100dvh;
    display: flex; flex-direction: column;
    position: relative; overflow: hidden;
  }

  /* Glow blob centralizado atrás do texto */
  .lp-glow {
    position: absolute; left: 50%; top: 48%;
    transform: translate(-50%, -50%);
    width: 700px; height: 500px; pointer-events: none;
    background: radial-gradient(ellipse at center,
      rgba(201,232,160,.13) 0%,
      rgba(25,77,56,.08) 45%,
      transparent 70%
    );
    filter: blur(40px);
  }
  @media (max-width: 600px) { .lp-glow { width: 400px; height: 300px; } }

  /* Grade sutil de fundo */
  .lp-grid {
    position: absolute; inset: 0; pointer-events: none;
    background-image:
      linear-gradient(rgba(201,232,160,.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(201,232,160,.04) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%);
  }

  /* Anéis do radar no canto inferior direito */
  .lp-radar {
    position: absolute; right: -60px; bottom: -80px;
    width: 440px; height: 440px; pointer-events: none; opacity: .5;
  }
  @media (max-width: 900px) { .lp-radar { opacity: .2; } }
  @media (max-width: 600px) { .lp-radar { display: none; } }
  .lp-radar-ring {
    position: absolute; border-radius: 50%;
    border: 1px solid rgba(201,232,160,.35);
    animation: lp-pulse 4s ease-out infinite;
  }
  .lp-radar-ring:nth-child(1) { inset: 160px; animation-delay: 0s; }
  .lp-radar-ring:nth-child(2) { inset: 100px; animation-delay: .6s; }
  .lp-radar-ring:nth-child(3) { inset: 40px;  animation-delay: 1.2s; }
  @keyframes lp-pulse {
    0%   { opacity: 0; }
    30%  { opacity: 1; }
    100% { opacity: 0; transform: scale(1.08); }
  }
  .lp-radar-dot {
    position: absolute; right: 60px; bottom: 80px;
    width: 8px; height: 8px; border-radius: 50%;
    background: var(--lime-bg);
    box-shadow: 0 0 20px 5px rgba(201,232,160,.5);
  }


  /* NAV — fixo com glassmorphism ao rolar */
  .lp-nav {
    position: relative; z-index: 10;
    padding: 20px max(40px, env(safe-area-inset-left, 0px));
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
  }
  @media (max-width: 600px) { .lp-nav { padding: 16px 20px; } }
  .lp-logo { font-weight: 800; font-size: 16px; color: #fff; letter-spacing: -.03em; }
  .lp-nav-actions { display: flex; align-items: center; gap: 10px; }
  .lp-nav-link {
    font-size: 13px; font-weight: 500; color: rgba(255,255,255,.55);
    padding: 7px 16px; border-radius: 999px; text-decoration: none;
    border: 1px solid rgba(255,255,255,.12); transition: all .15s;
  }
  .lp-nav-link:hover { color: #fff; border-color: rgba(255,255,255,.35); }
  .lp-nav-btn {
    font-size: 13px; font-weight: 700; color: #0f2d1e;
    background: var(--lime-bg); padding: 7px 18px; border-radius: 999px;
    text-decoration: none; white-space: nowrap; transition: opacity .15s, transform .1s;
  }
  .lp-nav-btn:hover { opacity: .9; transform: translateY(-1px); }

  /* Hero body — CENTRALIZADO */
  .lp-hero-body {
    flex: 1; display: flex; align-items: center; justify-content: center;
    padding: 32px max(40px, env(safe-area-inset-left, 0px)) 96px;
    position: relative; z-index: 2; text-align: center;
  }
  @media (max-width: 600px) { .lp-hero-body { padding: 24px 20px 72px; } }
  .lp-hero-inner { max-width: 760px; }

  /* Badge de anúncio */
  .lp-hero-badge {
    display: inline-flex; align-items: center; gap: 8px;
    background: rgba(201,232,160,.1); border: 1px solid rgba(201,232,160,.2);
    border-radius: 999px; padding: 5px 14px 5px 10px;
    font-size: 12px; font-weight: 600; color: var(--lime-bg);
    margin-bottom: 32px; letter-spacing: .01em;
    transition: background .15s;
  }
  .lp-hero-badge:hover { background: rgba(201,232,160,.18); }
  .lp-hero-badge-dot {
    width: 6px; height: 6px; border-radius: 50%; background: var(--lime-bg);
    animation: lp-blink 2s ease-in-out infinite;
  }
  @keyframes lp-blink { 0%,100% { opacity: 1; } 50% { opacity: .25; } }

  .lp-hero h1 {
    font-family: var(--text-body); font-weight: 800;
    font-size: clamp(36px, 5.6vw, 70px);
    color: #fff; line-height: 1.05; letter-spacing: -.035em;
    text-wrap: balance; margin-bottom: 24px;
  }
  .lp-hero h1 em {
    font-style: normal; color: var(--lime-bg);
    text-shadow: 0 0 40px rgba(201,232,160,.35);
  }

  .lp-hero-sub {
    font-size: 17px; color: rgba(255,255,255,.45);
    line-height: 1.7; max-width: 480px;
    margin: 0 auto 40px;
  }

  .lp-hero-ctas {
    display: flex; align-items: center; justify-content: center;
    gap: 12px; flex-wrap: wrap;
  }
  .lp-cta-primary {
    display: inline-flex; align-items: center; gap: 8px;
    background: var(--lime-bg); color: #0f2d1e;
    font-size: 15px; font-weight: 700;
    padding: 14px 28px; border-radius: 999px; text-decoration: none;
    box-shadow: 0 0 32px rgba(201,232,160,.2);
    transition: opacity .15s, transform .1s, box-shadow .15s;
  }
  .lp-cta-primary:hover { opacity: .9; transform: translateY(-1px); box-shadow: 0 0 48px rgba(201,232,160,.35); }
  .lp-cta-ghost {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 15px; font-weight: 500; color: rgba(255,255,255,.45);
    text-decoration: none; padding: 14px 20px;
    border: 1px solid rgba(255,255,255,.1); border-radius: 999px;
    transition: all .15s;
  }
  .lp-cta-ghost:hover { color: rgba(255,255,255,.8); border-color: rgba(255,255,255,.25); }
  .lp-cta-ghost-arrow { margin-left: 2px; transition: transform .15s; }
  .lp-cta-ghost:hover .lp-cta-ghost-arrow { transform: translateX(3px); }

  .lp-hero-note {
    margin-top: 24px; font-size: 12.5px; color: rgba(255,255,255,.22);
    display: flex; align-items: center; justify-content: center; gap: 20px; flex-wrap: wrap;
  }
  .lp-hero-note span { display: flex; align-items: center; gap: 5px; }
  .lp-hero-note span::before { content: "✓"; color: rgba(201,232,160,.6); font-size: 10px; }

  /* ════════════════════════════════
     STATS BAND
     ════════════════════════════════ */
  .lp-band {
    background: var(--bg); border-bottom: 1px solid var(--border);
  }
  .lp-band-inner {
    max-width: 1100px; margin: 0 auto;
    padding: 48px max(40px, env(safe-area-inset-left, 0px));
    display: grid; grid-template-columns: repeat(4,1fr);
    gap: 0; text-align: center;
  }
  @media (max-width: 720px) { .lp-band-inner { grid-template-columns: repeat(2,1fr); gap: 32px 0; } }
  @media (max-width: 400px) { .lp-band-inner { grid-template-columns: 1fr; gap: 28px; } }
  .lp-stat { padding: 0 20px; }
  .lp-stat + .lp-stat { border-left: 1px solid var(--border); }
  @media (max-width: 720px) { .lp-stat:nth-child(2n+1) { border-left: none; } }
  @media (max-width: 400px) { .lp-stat + .lp-stat { border-left: none; border-top: 1px solid var(--border); padding-top: 28px; } }
  .lp-stat-num {
    font-family: var(--text-body); font-size: 26px; font-weight: 700; color: var(--primary);
    line-height: 1; letter-spacing: -.02em; margin-bottom: 6px;
  }
  .lp-stat-txt { font-size: 13px; color: var(--muted); line-height: 1.4; }

  /* ════════════════════════════════
     COMO FUNCIONA (cards)
     ════════════════════════════════ */
  .lp-sec-como { background: #fff; }
  .lp-sec-inner { max-width: 1100px; margin: 0 auto; }
  .lp-sec { padding: 88px max(40px, env(safe-area-inset-left, 0px)); }
  @media (max-width: 600px) { .lp-sec { padding: 56px 20px; } }

  .lp-sec-label {
    font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    color: var(--muted); margin-bottom: 48px;
    display: flex; align-items: center; gap: 12px;
  }
  .lp-sec-label::after { content: ""; flex: 1; height: 1px; background: var(--border); }

  .lp-sec-heading {
    font-family: var(--text-body); font-size: clamp(28px, 3vw, 42px); font-weight: 700;
    color: var(--fg); letter-spacing: -.025em; line-height: 1.1;
    text-align: center; margin-bottom: 12px;
  }
  .lp-sec-sub {
    font-size: 17px; color: var(--muted); text-align: center;
    margin-bottom: 56px; line-height: 1.6;
  }

  .lp-cards-row {
    display: grid; grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }
  @media (max-width: 720px) { .lp-cards-row { grid-template-columns: 1fr; } }

  .lp-card {
    background: var(--bg); border: 1px solid var(--border);
    border-radius: 16px; padding: 32px;
  }
  .lp-card-num {
    width: 40px; height: 40px; border-radius: 50%;
    background: rgba(25,77,56,.1);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--text-body); font-size: 16px; font-weight: 700;
    color: var(--primary); margin-bottom: 20px; flex-shrink: 0;
  }
  .lp-card-title {
    font-size: 20px; font-weight: 600; color: var(--fg);
    margin-bottom: 10px; line-height: 1.25;
  }
  .lp-card-desc { font-size: 15px; color: var(--muted); line-height: 1.65; }

  /* ════════════════════════════════
     PREVIEW DO PRODUTO
     ════════════════════════════════ */
  .lp-sec-preview {
    background: var(--surface); border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
  }
  .lp-preview-grid {
    display: grid; grid-template-columns: 1fr 1fr;
    gap: 64px; align-items: start;
  }
  @media (max-width: 720px) { .lp-preview-grid { grid-template-columns: 1fr; gap: 40px; } }

  .lp-feats { display: flex; flex-direction: column; gap: 0; }
  .lp-feat {
    display: grid; grid-template-columns: 20px 1fr; gap: 16px;
    align-items: start; padding: 20px 0; border-bottom: 1px solid var(--border);
  }
  .lp-feat:last-child { border-bottom: none; }
  .lp-feat-icon {
    width: 20px; height: 20px; margin-top: 2px;
    background: var(--lime-bg); border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .lp-feat-icon svg { width: 10px; height: 10px; }
  .lp-feat-title { font-size: 15px; font-weight: 600; color: var(--fg); margin-bottom: 2px; }
  .lp-feat-sub { font-size: 14px; color: var(--muted); line-height: 1.5; }

  /* Mock */
  .lp-mock {
    background: var(--bg); border: 1px solid var(--border);
    border-radius: 12px; overflow: hidden;
    box-shadow: 0 4px 32px rgba(0,0,0,.06), 0 1px 4px rgba(0,0,0,.04);
    position: sticky; top: 32px;
  }
  .lp-mock-topbar {
    background: var(--surface); border-bottom: 1px solid var(--border);
    padding: 10px 16px; display: flex; align-items: center; gap: 8px;
  }
  .lp-mock-dots { display: flex; gap: 5px; }
  .lp-mock-dot { width: 9px; height: 9px; border-radius: 50%; }
  .lp-mock-dot:nth-child(1) { background: #FF5F57; }
  .lp-mock-dot:nth-child(2) { background: #FEBC2E; }
  .lp-mock-dot:nth-child(3) { background: #28C840; }
  .lp-mock-title { font-size: 12px; color: var(--muted); margin-left: auto; }

  .lp-mock-header {
    background: var(--primary); padding: 16px 18px;
    display: flex; justify-content: space-between; align-items: center;
  }
  .lp-mock-logo { font-weight: 700; font-size: 13px; color: #fff; letter-spacing: -.02em; }
  .lp-mock-neg { font-size: 11px; color: rgba(255,255,255,.45); }
  .lp-mock-body { padding: 16px; display: flex; flex-direction: column; gap: 12px; }

  .lp-mock-cards { display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; }
  .lp-mock-card { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 12px 14px; }
  .lp-mock-card-label { font-size: 10px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
  .lp-mock-card-num { font-family: var(--text-body); font-size: 26px; font-weight: 800; color: var(--primary); line-height: 1; letter-spacing: -.02em; }
  .lp-mock-card-num span { font-size: 12px; color: var(--muted); font-family: var(--text-body); }

  .lp-mock-section { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 14px; }
  .lp-mock-section-label { font-size: 10px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase; color: var(--muted); margin-bottom: 10px; }
  .lp-mock-bar-row { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; }
  .lp-mock-bar-row:last-child { margin-bottom: 0; }
  .lp-mock-bar-label { font-size: 12px; color: var(--fg); min-width: 50px; }
  .lp-mock-bar-track { flex: 1; background: var(--border); border-radius: 3px; height: 5px; overflow: hidden; }
  .lp-mock-bar-fill { height: 100%; background: var(--primary); border-radius: 3px; }
  .lp-mock-bar-pct { font-size: 11px; font-weight: 600; color: var(--muted); min-width: 32px; text-align: right; }

  /* ════════════════════════════════
     CTA FINAL (dark green)
     ════════════════════════════════ */
  .lp-sec-cta { background: var(--primary); text-align: center; }
  .lp-cta-wrap { max-width: 640px; margin: 0 auto; }
  .lp-cta-h {
    font-family: var(--text-body); font-size: clamp(30px, 4.2vw, 50px);
    font-weight: 800; color: #fff; text-wrap: balance;
    margin-bottom: 12px; line-height: 1.08; letter-spacing: -.03em;
  }
  .lp-cta-h em { font-style: normal; color: var(--lime-bg); }
  .lp-cta-sub { font-size: 16px; color: rgba(255,255,255,.45); margin-bottom: 36px; }
  .lp-cta-btn {
    display: inline-flex; align-items: center; gap: 8px;
    background: var(--lime-bg); color: var(--primary);
    font-size: 16px; font-weight: 700;
    padding: 15px 36px; border-radius: 999px; text-decoration: none;
    transition: opacity .15s, transform .1s;
  }
  .lp-cta-btn:hover { opacity: .9; transform: translateY(-1px); }

  /* ════════════════════════════════
     FOOTER
     ════════════════════════════════ */
  .lp-footer {
    background: #0a1a12; color: rgba(255,255,255,.3);
    padding: 28px max(40px, env(safe-area-inset-left, 0px));
    display: flex; justify-content: space-between; align-items: center;
    gap: 16px; flex-wrap: wrap; font-size: 13px;
    border-top: 1px solid rgba(255,255,255,.06);
  }
  .lp-footer-logo { font-weight: 700; font-size: 15px; color: rgba(255,255,255,.6); letter-spacing: -.02em; }
`;

export default function Home() {
  const BARS = [
    { cat: "geral",   pct: 83 },
    { cat: "preço",   pct: 50 },
    { cat: "horário", pct: 25 },
    { cat: "bairro",  pct: 100 },
    { cat: "serviço", pct: 40 },
  ];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* ═══════════════════════
          HERO
      ═══════════════════════ */}
      <div className="lp-hero">
        {/* Fundos decorativos */}
        <div className="lp-glow"  aria-hidden="true" />
        <div className="lp-grid"  aria-hidden="true" />
        <div className="lp-radar" aria-hidden="true">
          <div className="lp-radar-ring" />
          <div className="lp-radar-ring" />
          <div className="lp-radar-ring" />
          <div className="lp-radar-dot"  />
        </div>

        {/* Nav */}
        <nav className="lp-nav">
          <span className="lp-logo">Citado</span>
          <div className="lp-nav-actions">
            <a href="/login" className="lp-nav-link">Entrar</a>
            <a href="/login" className="lp-nav-btn">Criar conta</a>
          </div>
        </nav>

        {/* Conteúdo hero — centralizado */}
        <div className="lp-hero-body">
          <div className="lp-hero-inner">

            <a href="/login" className="lp-hero-badge">
              <span className="lp-hero-badge-dot" />
              Diagnóstico 100% gratuito &nbsp;→
            </a>

            <h1>
              Seu negócio aparece<br />
              quando o ChatGPT responde<br />
              <em>uma indicação?</em>
            </h1>

            <p className="lp-hero-sub">
              Em 2 horas você recebe nota de visibilidade, quem aparece
              no seu lugar e 5 ações práticas para mudar isso.
            </p>

            <div className="lp-hero-ctas">
              <a href="/login" className="lp-cta-primary">
                Solicitar diagnóstico grátis
              </a>
              <a href="/login" className="lp-cta-ghost">
                Já tenho conta <span className="lp-cta-ghost-arrow">→</span>
              </a>
            </div>

            <div className="lp-hero-note">
              <span>Gratuito</span>
              <span>Resultado em até 2 horas</span>
              <span>Sem compromisso</span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════
          STATS BAND
      ═══════════════════════ */}
      <div className="lp-band">
        <div className="lp-band-inner">
          <div className="lp-stat">
            <div className="lp-stat-num">2 horas</div>
            <div className="lp-stat-txt">para ter seu resultado</div>
          </div>
          <div className="lp-stat">
            <div className="lp-stat-num">ChatGPT + Gemini</div>
            <div className="lp-stat-txt">as IAs que mais importam</div>
          </div>
          <div className="lp-stat">
            <div className="lp-stat-num">5 ações</div>
            <div className="lp-stat-txt">para melhorar imediatamente</div>
          </div>
          <div className="lp-stat">
            <div className="lp-stat-num">100% gratuito</div>
            <div className="lp-stat-txt">no diagnóstico inicial</div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════
          COMO FUNCIONA
      ═══════════════════════ */}
      <section className="lp-sec lp-sec-como">
        <div className="lp-sec-inner">
          <h2 className="lp-sec-heading">Como funciona</h2>
          <p className="lp-sec-sub">3 passos simples para saber onde você está</p>

          <div className="lp-cards-row">
            <div className="lp-card">
              <div className="lp-card-num">1</div>
              <div className="lp-card-title">Informe seu negócio</div>
              <div className="lp-card-desc">Nome, cidade e categoria. Leva menos de 1 minuto para preencher. Nenhum cartão necessário.</div>
            </div>
            <div className="lp-card">
              <div className="lp-card-num">2</div>
              <div className="lp-card-title">A IA pesquisa por você</div>
              <div className="lp-card-desc">Rodamos 15+ perguntas no ChatGPT e no Gemini, as mesmas que seus clientes digitariam.</div>
            </div>
            <div className="lp-card">
              <div className="lp-card-num">3</div>
              <div className="lp-card-title">Receba seu diagnóstico</div>
              <div className="lp-card-desc">Nota 0-100, quem aparece no seu lugar e 5 ações práticas para você melhorar esta semana.</div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════
          PREVIEW DO PRODUTO
      ═══════════════════════ */}
      <section className="lp-sec lp-sec-preview">
        <div className="lp-sec-inner lp-preview-grid">

          {/* Esquerda: o que o relatório mostra */}
          <div>
            <div className="lp-sec-label">O que o relatório mostra</div>
            <div className="lp-feats">
              {[
                { t: "Nota de visibilidade", s: "Calculada pela frequência e posição nas respostas do ChatGPT e Gemini." },
                { t: "Presença por tipo de pergunta", s: "Geral, preço, horário, bairro, serviço — onde você aparece e onde não aparece." },
                { t: "Quem aparece no seu lugar", s: "Os concorrentes que a IA cita quando você não está presente." },
                { t: "Fontes que a IA consultou", s: "Os sites que o ChatGPT usou para montar a resposta — com links clicáveis." },
                { t: "5 ações para esta semana", s: "O que fazer imediatamente para começar a aparecer nas próximas respostas." },
              ].map((f) => (
                <div key={f.t} className="lp-feat">
                  <div className="lp-feat-icon">
                    <svg viewBox="0 0 10 8" fill="none" stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="1 4 4 7 9 1" />
                    </svg>
                  </div>
                  <div>
                    <div className="lp-feat-title">{f.t}</div>
                    <div className="lp-feat-sub">{f.s}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Direita: mock */}
          <div>
            <div className="lp-mock">
              <div className="lp-mock-topbar">
                <div className="lp-mock-dots">
                  <div className="lp-mock-dot" /><div className="lp-mock-dot" /><div className="lp-mock-dot" />
                </div>
                <div className="lp-mock-title">Relatório de Visibilidade</div>
              </div>
              <div className="lp-mock-header">
                <span className="lp-mock-logo">Citado</span>
                <span className="lp-mock-neg">Exemplo · Lagoa Santa</span>
              </div>
              <div className="lp-mock-body">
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
                <div className="lp-mock-section">
                  <div className="lp-mock-section-label">Presença por tipo de pergunta</div>
                  {BARS.map((r) => (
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

      {/* ═══════════════════════
          CTA FINAL
      ═══════════════════════ */}
      <section className="lp-sec lp-sec-cta">
        <div className="lp-cta-wrap">
          <h2 className="lp-cta-h">
            Descubra agora se seu negócio <em>existe para a IA</em>
          </h2>
          <p className="lp-cta-sub">Gratuito para o primeiro diagnóstico. Resultado em até 2 horas.</p>
          <a href="/login" className="lp-cta-btn">
            Solicitar diagnóstico grátis
          </a>
        </div>
      </section>

      {/* ═══════════════════════
          FOOTER
      ═══════════════════════ */}
      <footer className="lp-footer">
        <span className="lp-footer-logo">Citado</span>
        <span>Amostra feita por IA · resultado pode variar a cada pergunta</span>
      </footer>
    </>
  );
}
