"use client";
import { useState } from "react";

export function AdminLogin({ erro: erroExterno }: { erro?: string }) {
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState(erroExterno ?? "");

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErro("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senha }),
      });
      if (res.ok) {
        window.location.reload();
      } else {
        const d = await res.json() as { erro?: string };
        setErro(d.erro ?? "Senha incorreta.");
      }
    } catch {
      setErro("Sem conexão.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg)", padding: 24,
    }}>
      <div style={{ width: "100%", maxWidth: 360, textAlign: "center" }}>
        <div style={{ fontWeight: 700, fontSize: 20, color: "var(--primary)", letterSpacing: "-.02em", marginBottom: 32 }}>
          Citado · Admin
        </div>
        <form
          onSubmit={entrar}
          style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 12, padding: "28px 24px",
            display: "flex", flexDirection: "column", gap: 16,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6, textAlign: "left" }}>
            <label style={{ fontSize: 14, fontWeight: 600, color: "var(--fg)" }}>Senha</label>
            <input
              type="password"
              value={senha}
              onChange={e => setSenha(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              style={{
                fontSize: 17, fontFamily: "var(--text-body)", color: "var(--fg)",
                background: "var(--bg)", border: "1px solid var(--border)",
                borderRadius: 7, padding: "11px 14px", outline: "none",
              }}
            />
          </div>
          {erro && <p style={{ fontSize: 14, color: "#c0392b", margin: 0 }}>{erro}</p>}
          <button
            type="submit"
            disabled={loading}
            style={{
              background: "var(--primary)", color: "#fff",
              fontSize: 16, fontWeight: 600, fontFamily: "var(--text-body)",
              border: "none", borderRadius: 999, padding: "12px 24px",
              cursor: loading ? "not-allowed" : "pointer", opacity: loading ? .6 : 1,
            }}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
