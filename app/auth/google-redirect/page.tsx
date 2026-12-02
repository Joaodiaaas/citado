"use client";
import { useEffect } from "react";
import { useSession } from "next-auth/react";

export default function GoogleRedirect() {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated") {
      window.location.href = "/login";
      return;
    }

    const email = session?.user?.email;
    if (!email) {
      window.location.href = "/?sem-relatorio=1";
      return;
    }

    fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contato: email }),
    })
      .then((r) => r.json())
      .then((data: { ok?: boolean; token?: string }) => {
        if (data.ok && data.token) {
          try { localStorage.setItem("citado_token", data.token); } catch {}
          window.location.href = `/r/${data.token}`;
        } else {
          window.location.href = "/?sem-relatorio=1";
        }
      })
      .catch(() => {
        window.location.href = "/?sem-relatorio=1";
      });
  }, [session, status]);

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      minHeight: "100dvh", fontFamily: "system-ui",
      background: "#F7F7F2", color: "#194D38", fontSize: 16,
    }}>
      Carregando sua conta...
    </div>
  );
}
