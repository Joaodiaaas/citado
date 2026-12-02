import type { Metadata } from "next";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Citado — Seu negócio aparece no ChatGPT?",
  description: "Descubra se o ChatGPT recomenda seu negócio quando alguém pede indicação. Diagnóstico gratuito em até 2 horas.",
  robots: "noindex",
  openGraph: {
    title: "Citado — Seu negócio aparece no ChatGPT?",
    description: "Descubra se o ChatGPT recomenda seu negócio quando alguém pede indicação. Diagnóstico gratuito em até 2 horas.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
        <style>{`
          :root {
            --bg:       #F7F7F2;
            --surface:  #FFFFFF;
            --fg:       #171B18;
            --primary:  #194D38;
            --lime-bg:  #C9E8A0;
            --border:   #E2E5E0;
            --muted:    #5C6360;
            --text-body: 'Plus Jakarta Sans', system-ui, sans-serif;
            --text-serif: 'Instrument Serif', Georgia, serif;
          }

          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

          body {
            background: var(--bg);
            color: var(--fg);
            font-family: var(--text-body);
            font-size: 17px;
            line-height: 1.6;
            -webkit-font-smoothing: antialiased;
          }

          a { color: var(--primary); }
          strong { font-weight: 600; }
        `}</style>
      </head>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
