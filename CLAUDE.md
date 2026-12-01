# Citado — contexto do projeto

> Este arquivo é lido pelo Claude Code no começo de toda sessão.
> Mantenha a seção **Status atual** em dia: é ela que faz uma sessão nova saber onde paramos.
> **Sempre ler o DESIGN.md antes de mexer em visual.**

## Quem eu sou e como trabalhar comigo

- Tenho 15 anos e moro em Lagoa Santa (MG). Já fiz: StudySwap (aulas entre alunos; beta com 45 cadastros em 1 hora, pagamentos falharam por eu ser menor), Orienta+ (Vercel + Upstash) e vídeos com Remotion.
- **Quero APRENDER, não só copiar.** Então, Claude:
  - Explique cada arquivo que criar ou mudar: o que faz e por que existe.
  - Avance em passos pequenos e me passe 1 a 3 exercícios curtos por passo.
  - Não resolva meus exercícios, a não ser que eu peça. Dê dicas primeiro.
  - Prefira código simples e legível a código "esperto".
- **Sempre me avise** quando algo tiver custo (chamada de API, serviço pago) ou risco legal, ANTES de eu rodar.
- No máximo 1 sócio. Contratos, contas pagas e cobrança ficam no nome/CNPJ do meu responsável (pai ou mãe). Não posso ter MEI.

## O produto: Citado

GEO (Generative Engine Optimization) para negócios locais brasileiros: mostra se o negócio aparece quando alguém pergunta ao ChatGPT ou ao Gemini "qual o melhor [tipo] em [cidade]?", quem aparece no lugar dele e o que fazer para melhorar.

**Espaço de mercado:** Otterly (a partir de US$ 29/mês) e Peec AI (a partir de US$ 95/mês) são em dólar, em inglês e para marcas e agências. No Brasil, a Promptado atende grandes empresas e a RD Station tem análise GEO para marketing. Falta algo barato, em português, para a clínica, o restaurante e o escritório de bairro, entregue no WhatsApp.

### v1
1. Dono informa: nome do negócio, cidade, categoria (ex.: dentista).
2. Sistema gera 10 a 20 perguntas que um cliente faria e roda cada uma no ChatGPT e no Gemini via API, com busca na web, mais de uma vez por pergunta (as respostas variam).
3. Registra: se o negócio foi citado, em que posição, concorrentes citados, fontes/sites usados pela IA.
4. Página de relatório: nota 0 a 100, concorrentes, 5 ações práticas (Perfil da Empresa no Google, avaliações, página de perguntas frequentes no site, dados estruturados, cadastro em guias locais).
5. Plano pago: roda toda semana e manda a evolução por WhatsApp ou e-mail.

### Regras inegociáveis
- Vender **tendência e melhoria medida**. NUNCA prometer "primeiro lugar garantido" (seria propaganda enganosa pelo Código de Defesa do Consumidor, e é impossível de cumprir).
- O relatório deve dizer que é uma **amostra feita pela API**: não é exatamente o que cada pessoa vê no app do ChatGPT (cada usuário tem histórico, local e modelo diferentes).
- Mostrar os links que a IA citou, clicáveis, sempre que exibirmos uma resposta com busca na web (exigência da OpenAI para o recurso de busca).
- Perguntas vão "puras" para a IA, como um cliente digitaria. Nada no prompt pode favorecer o cliente.

## Stack
- Next.js na Vercel (a partir da Semana 3). Até lá, scripts em TypeScript rodados com `tsx`.
- Upstash (Redis e filas).
- API da OpenAI (Responses API + ferramenta `web_search`) e API do Google Gemini (Grounding com Google Search).
- Cobrança recorrente via Asaas (Pix Automático) no CNPJ do responsável.

## Estrutura de pastas
```
citado/
├── CLAUDE.md              ← este arquivo
├── README.md              ← como rodar
├── package.json           ← dependências e comandos (npm run ...)
├── tsconfig.json          ← regras do TypeScript
├── .env.example           ← modelo das variáveis (vai para o Git, sem segredos)
├── .env.local             ← SEGREDOS de verdade (NUNCA vai para o Git)
├── lib/                   ← lógica reutilizável (o Next.js vai usar a mesma)
│   ├── config.ts          ← lê .env.local
│   ├── precos.ts          ← preços e cálculo de custo
│   └── openai.ts          ← perguntar à OpenAI e ler a resposta
├── scripts/               ← coisas que rodo no terminal
│   └── pergunta.ts        ← Semana 1: 1 pergunta → resposta + custo
├── exemplos/              ← respostas FICTÍCIAS para testar sem gastar
├── saidas/                ← JSONs salvos pelos scripts (fora do Git)
└── aprendizado/           ← aulas e exercícios de cada semana
```
Regra: `lib/` não sabe nada de terminal nem de página; só recebe dados e devolve dados.

## Plano de 5 semanas
- [ ] **Semana 1:** script que manda 1 pergunta para a API e lê a resposta (APIs, chaves secretas, JSON, custo por chamada).
- [ ] **Semana 2:** lote de perguntas por negócio, salvo no Upstash (banco, filas, controle de gastos).
- [ ] **Semana 3:** página de relatório na Vercel (front-end, gráficos, link compartilhável).
- [ ] **Semana 4:** rotina semanal automática e envio do resumo (tarefas agendadas).
- [ ] **Semana 5:** cobrança recorrente com Pix Automático via Asaas.

## Plano de vendas
- Isca: diagnóstico grátis de 1 página para 20 negócios de Lagoa Santa e BH ("você aparece em 2 de 15 perguntas; seu concorrente, em 9").
- Preços para testar: R$ 49 a R$ 99/mês (monitoramento) ou R$ 300 a R$ 600/mês (eu executo as melhorias).
- Meta do 1º mês: 3 clientes pagando.

## Custos (conferidos em 30/11/2026, CONFIRA antes de decidir preço)
| Item | Preço |
|---|---|
| OpenAI `gpt-6-luna` | US$ 0,10 entrada / US$ 0,50 saída por 1 milhão de tokens |
| OpenAI `gpt-6.1-terra` | US$ 1,00 / US$ 5,00 por 1 milhão de tokens |
| OpenAI busca na web | US$ 10 por 1.000 buscas (+ tokens das páginas lidas) |
| Gemini, busca do Google (Gemini 3) | 5.000 prompts/mês grátis no plano pago, depois US$ 14 por 1.000 buscas |
| Câmbio usado nas contas | R$ 5,50 por dólar (conservador: inclui IOF e taxa do cartão) |

- Na OpenAI, a **taxa da busca domina o custo**, não os tokens. Uma pergunta custa por volta de US$ 0,01 a 0,04.
- Regras: estimar o custo ANTES de rodar qualquer lote; ter limite de gasto configurado no painel; `OPENAI_MAX_BUSCAS` como freio por pergunta.
- Fontes: developers.openai.com/api/docs/pricing · ai.google.dev/gemini-api/docs/pricing

## Riscos legais (checklist)
- [ ] Contas da OpenAI e do Google no nome do responsável, com cartão dele. Os termos de API da OpenAI exigem capacidade de assinar contrato; os do Gemini exigem 18 anos ou mais para usar a API.
- [ ] Chaves de API só em `.env.local` (local) e nas variáveis de ambiente da Vercel. Nunca no Git, em print, em chat ou em código que roda no navegador (nada de `NEXT_PUBLIC_` com segredo).
- [ ] Antes de guardar WhatsApp/e-mail de clientes (Semana 2+): aviso de privacidade simples e só os dados necessários (LGPD).
- [ ] Antes de investir na marca: buscar "Citado" no INPI.
- [ ] Contrato de prestação de serviço e cobrança no CNPJ do responsável (Semana 5).

## Convenções de código
- TypeScript, `strict`. Nomes do domínio em português (`perguntarOpenAI`, `foiCitado`); nomes das APIs ficam como são.
- Comentários em português explicando o PORQUÊ.
- Toda função que chama API paga fica em `lib/` e devolve também o custo estimado.
- Separar "buscar" (rede, custa dinheiro) de "ler" (função pura, testável de graça).

## Comandos
- `npm install`: instala as dependências.
- `npm run exemplo`: roda com resposta fictícia (custo zero).
- `npm run pergunta -- "sua pergunta"`: chamada real (custa ~R$ 0,05 a 0,25).
- `npm run checar`: o TypeScript confere os tipos sem rodar nada.

## Status atual
- **Semanas 1, 2 e 3 concluídas.** Scripts de pergunta, lote, `foiCitado()`, Upstash e Vercel tudo funcionando.
- **Landing page** com multi-seções: hero dark-green, stats band, como funciona (3 cards), preview do produto (2 colunas), formulário.
- **Relatório com sidebar** (Dashboard / Resultados / Melhorias). `app/r/[token]/page.tsx` é Server Component; `RelatorioClient.tsx` é Client Component com `useState` para trocar aba.
- **Fluxo completo:** formulário → `POST /api/solicitar` → cria registro "aguardando" no Redis → redireciona para `/r/[token]` → página mostra "Análise em andamento" → quando João roda `npm run diagnostico`, o relatório aparece completo.
- **localStorage** salva o token após envio do formulário; ao voltar ao site o cliente é redirecionado automaticamente. Nav mostra "Ver meu relatório →" se já tem token salvo.
- **Deploy:** https://citado-mn39.vercel.app · GitHub: Joaodiaaas/citado
- **Próximo:** abordar primeiros clientes em Lagoa Santa com o diagnóstico grátis.

## Para depois (NÃO agora)
- **Landing page** com navbar, hero, como funciona, preços e FAQ honesto. Usar a direção visual do DESIGN.md e linguagem de dono de comércio. Fazer só depois do primeiro cliente zero.
- Modelo Spond (app grátis + taxa por pagamento), "Slash sem banco" (fintech sobre parceiro licenciado com split), Pix Automático como produto, radar de licitações com IA para um nicho, radar da reforma tributária para contadores.
