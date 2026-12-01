import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Citado",
  robots: "noindex", // Google não lista estas páginas
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: 680, margin: "0 auto", padding: "24px 16px", color: "#1a1a1a" }}>
        {children}
      </body>
    </html>
  );
}
