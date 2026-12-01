"use client";

import { useState, type FormEvent } from "react";

const CATEGORIAS = [
  "dentista", "médico", "advogado", "contador", "psicólogo",
  "restaurante", "pizzaria", "lanchonete", "padaria", "cafeteria",
  "academia", "salão de beleza", "barbearia", "clínica estética",
  "mecânico", "elétrica automotiva", "oficina",
  "farmácia", "pet shop", "escola", "outros",
];

const CSS = `
  *, *::before, *::after { box-sizing: border-box; }

  .lp-wrap { min-height: 100dvh; display: flex; flex-direction: column; }

  .lp-nav {
    padding: 14px 24px; display: flex; align-items: center;
    justify-content: space-between; border-bottom: 1px solid var(--border);
  }
  .lp-logo { font-weight: 700; font-size: 16px; color: var(--primary); letter-spacing: -.02em; }
  .lp-nav-tag { font-size: 13px; color: var(--muted); background: var(--lime-bg); padding: 3px 10px; border-radius: 20px; font-weight: 600; }

  .lp-hero {
    max-width: 640px; margin: 0 auto; padding: 56px 24px 48px;
    text-align: center; flex: 1;
  }
  .lp-hero h1 {
    font-family: var(--text-serif); font-weight: 400; line-height: 1.1;
    font-size: clamp(28px, 7vw, 46px); color: var(--fg); margin-bottom: 16px;
  }
  .lp-hero p { font-size: 18px; color: var(--muted); line-height: 1.6; max-width: 480px; margin: 0 auto 40px; }

  .lp-form {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 10px; padding: 28px 24px; text-align: left;
    display: flex; flex-direction: column; gap: 18px;
  }
  .lp-field { display: flex; flex-direction: column; gap: 6px; }
  .lp-label { font-size: 14px; font-weight: 600; color: var(--fg); }
  .lp-input, .lp-select {
    font-size: 17px; font-family: var(--text-body); color: var(--fg);
    background: var(--bg); border: 1px solid var(--border); border-radius: 7px;
    padding: 11px 14px; width: 100%; outline: none;
    transition: border-color .15s;
  }
  .lp-input:focus, .lp-select:focus { border-color: var(--primary); }
  .lp-input::placeholder { color: var(--muted); }

  .lp-btn {
    width: 100%; background: var(--primary); color: #fff;
    font-size: 17px; font-weight: 600; font-family: var(--text-body);
    border: none; border-radius: 999px; padding: 14px 24px;
    cursor: pointer; letter-spacing: -.01em; transition: opacity .15s;
  }
  .lp-btn:disabled { opacity: .6; cursor: not-allowed; }

  .lp-erro { font-size: 14px; color: #c0392b; margin-top: -8px; }

  .lp-ok {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 10px; padding: 36px 28px; text-align: center;
  }
  .lp-ok h2 { font-family: var(--text-serif); font-size: 26px; font-weight: 400; margin-bottom: 10px; }
  .lp-ok p  { font-size: 17px; color: var(--muted); line-height: 1.6; }

  .lp-como { max-width: 640px; margin: 0 auto; padding: 0 24px 56px; }
  .lp-como h2 { font-size: 14px; font-weight: 600; letter-spacing: .07em; text-transform: uppercase; color: var(--muted); margin-bottom: 20px; }
  .lp-steps { display: flex; flex-direction: column; gap: 0; }
  .lp-step { display: flex; gap: 16px; align-items: flex-start; padding: 14px 0; border-bottom: 1px solid var(--border); }
  .lp-step:last-child { border-bottom: none; }
  .lp-step-num {
    width: 28px; height: 28px; border-radius: 50%; background: var(--lime-bg);
    color: var(--fg); font-weight: 700; font-size: 14px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .lp-step-text { font-size: 16px; color: var(--fg); line-height: 1.5; padding-top: 2px; }

  .lp-footer { border-top: 1px solid var(--border); padding: 20px 24px; font-size: 13px; color: var(--muted); text-align: center; }
`;

export default function Home() {
  const [form, setForm] = useState({ negocio: "", cidade: "", categoria: "", contato: "" });
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");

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
      if (res.ok) {
        setEnviado(true);
      } else {
        const data = await res.json() as { erro?: string };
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
      <div className="lp-wrap">

        {/* Nav */}
        <nav className="lp-nav">
          <span className="lp-logo">Citado</span>
          <span className="lp-nav-tag">Grátis na primeira análise</span>
        </nav>

        {/* Hero + Form */}
        <section className="lp-hero">
          <h1>Seu negócio aparece quando alguém pede uma indicação no ChatGPT?</h1>
          <p>Em 2 horas você recebe um relatório mostrando se o ChatGPT te cita, quem aparece no seu lugar e o que fazer.</p>

          {enviado ? (
            <div className="lp-ok">
              <h2>Recebemos seu pedido!</h2>
              <p>
                Vamos analisar <strong>{form.negocio}</strong> em {form.cidade}
                {" "}e mandar o link do relatório para <strong>{form.contato}</strong> em até 2 horas.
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
        </section>

        {/* Como funciona */}
        <section className="lp-como">
          <h2>Como funciona</h2>
          <div className="lp-steps">
            <div className="lp-step">
              <div className="lp-step-num">1</div>
              <span className="lp-step-text">Você preenche o formulário acima com o nome, a cidade e o tipo do seu negócio.</span>
            </div>
            <div className="lp-step">
              <div className="lp-step-num">2</div>
              <span className="lp-step-text">Fazemos 20 perguntas reais ao ChatGPT — as mesmas que seus clientes fariam — e registramos se o seu negócio aparece.</span>
            </div>
            <div className="lp-step">
              <div className="lp-step-num">3</div>
              <span className="lp-step-text">Em até 2 horas você recebe um link com o relatório: nota, quem aparece no seu lugar e o que fazer esta semana.</span>
            </div>
          </div>
        </section>

        <footer className="lp-footer">
          Amostra feita por inteligência artificial. Resultado pode variar a cada pergunta.
        </footer>

      </div>
    </>
  );
}
