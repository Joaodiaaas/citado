"use client";
import { useState } from "react";

const CSS = `
  *, *::before, *::after { box-sizing: border-box; }
  .login-page {
    min-height: 100dvh;
    display: flex; align-items: center; justify-content: center;
    background: var(--bg); padding: 20px;
  }
  .login-box { width: 100%; max-width: 420px; }
  .login-logo {
    font-weight: 700; font-size: 22px; color: var(--primary);
    letter-spacing: -.03em; text-align: center; margin-bottom: 36px;
  }
  .login-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 14px; padding: 32px 28px;
    display: flex; flex-direction: column; gap: 20px;
  }
  .login-titulo {
    font-family: var(--text-serif); font-size: 26px; font-weight: 700;
    color: var(--fg); margin: 0 0 4px; letter-spacing: -.02em; line-height: 1.2;
  }
  .login-sub { font-size: 15px; color: var(--muted); margin: 0; line-height: 1.5; }
  .login-label {
    font-size: 13px; font-weight: 600; color: var(--fg); display: block; margin-bottom: 6px;
  }
  .login-input {
    width: 100%; font-size: 17px; font-family: var(--text-body);
    color: var(--fg); background: var(--bg);
    border: 1.5px solid var(--border); border-radius: 8px;
    padding: 12px 14px; outline: none; transition: border-color .15s;
  }
  .login-input:focus { border-color: var(--primary); }
  .login-erro { font-size: 14px; color: #c0392b; margin: -8px 0 0; }
  .login-btn {
    width: 100%; background: var(--primary); color: #fff;
    font-size: 17px; font-weight: 600; font-family: var(--text-body);
    border: none; border-radius: 999px; padding: 14px 24px;
    cursor: pointer; transition: opacity .15s;
  }
  .login-btn:disabled { opacity: .55; cursor: not-allowed; }
  .login-divider { text-align: center; color: var(--muted); font-size: 14px; }
  .login-novo {
    display: block; text-align: center; color: var(--primary);
    font-size: 15px; font-weight: 500; text-decoration: none;
  }
  .login-novo:hover { text-decoration: underline; }
`;

export default function Login() {
  const [contato, setContato] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  async function buscar(e: React.FormEvent) {
    e.preventDefault();
    if (!contato.trim()) { setErro("Digite seu WhatsApp ou e-mail."); return; }
    setLoading(true);
    setErro("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contato }),
      });
      const data = await res.json() as { ok?: boolean; token?: string; erro?: string };
      if (data.ok && data.token) {
        try { localStorage.setItem("citado_token", data.token); } catch {}
        window.location.href = `/r/${data.token}`;
      } else {
        setErro(data.erro ?? "Não encontramos seu relatório.");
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
      <div className="login-page">
        <div className="login-box">
          <div className="login-logo">Citado</div>
          <div className="login-card">
            <div>
              <p className="login-titulo">Acesse seu relatório</p>
              <p className="login-sub">Use o WhatsApp ou e-mail que você deixou no formulário.</p>
            </div>
            <form onSubmit={buscar} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className="login-label">WhatsApp ou e-mail</label>
                <input
                  className="login-input"
                  type="text"
                  placeholder="(31) 99999-9999 ou voce@email.com"
                  value={contato}
                  onChange={e => { setContato(e.target.value); setErro(""); }}
                  autoComplete="tel"
                />
              </div>
              {erro && <p className="login-erro">{erro}</p>}
              <button className="login-btn" type="submit" disabled={loading}>
                {loading ? "Buscando..." : "Ver meu relatório →"}
              </button>
            </form>
            <div className="login-divider">— não tem relatório ainda? —</div>
            <a href="/" className="login-novo">Pedir diagnóstico grátis</a>
          </div>
        </div>
      </div>
    </>
  );
}
