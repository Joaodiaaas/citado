# Citado

Mostra se um negócio local aparece quando alguém pergunta ao ChatGPT ou ao Gemini "qual o melhor [tipo] em [cidade]?".

## Rodar pela primeira vez

Precisa do Node.js 20.12 ou mais novo (`node --version`).

```bash
npm install          # instala as dependências
npm run exemplo      # testa com uma resposta fictícia, custo zero
```

## Rodar de verdade (custa dinheiro)

1. Copie `.env.example` para `.env.local` e coloque sua `OPENAI_API_KEY`.
2. Rode:

```bash
npm run pergunta -- "qual o melhor dentista em Lagoa Santa?"
```

Cada pergunta custa por volta de R$ 0,05 a R$ 0,25. O script mostra o custo estimado no final e salva a resposta completa em `saidas/`.

As aulas e os exercícios estão em `aprendizado/`.
