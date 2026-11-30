# Semana 1: falar com uma IA pelo código

**Objetivo:** mandar 1 pergunta para a API da OpenAI, com busca na web, e entender TUDO o que volta: o texto, os links, as buscas, os tokens e quanto custou.

**Conceitos da semana:** API · chave secreta · JSON · custo por chamada.

---

## Passo 0: rodar sem gastar nada (faça agora)

```bash
cd citado
npm install
npm run exemplo
```

O `npm run exemplo` lê uma resposta **fictícia** que está em `exemplos/` (negócios inventados, links falsos) e passa pelo mesmo código que lê as respostas de verdade. Assim você vê o fluxo inteiro antes de ter uma chave, sem gastar nada.

Abra o arquivo que apareceu em `saidas/`. É o JSON que você vai estudar no exercício 1.

## Passo 1: a chave (faça junto com seu responsável)

⚠️ **Risco legal:** os termos de API da OpenAI exigem que quem abre a conta possa assinar contrato. Com 15 anos, você ainda não pode. Então a conta e o cartão são do seu responsável, de preferência ligados ao CNPJ dele. Os termos do Gemini são mais duros: exigem **18 anos ou mais para usar** a API. Conversem sobre isso antes da parte do Gemini.

1. Seu responsável cria a conta em **platform.openai.com** e coloca um crédito pequeno (US$ 5 já dá para centenas de perguntas). A API é pré-paga e separada do ChatGPT Plus.
2. Nas configurações de cobrança e limites da conta (Billing / Limits), configurem um limite de gasto mensal baixo e um alerta por e-mail. Esse é o seu freio de mão contra um erro de código que fique chamando a API sem parar.
3. Criem um **projeto** chamado `citado` e, dentro dele, uma **API key**.
4. No seu computador: copie `.env.example` para `.env.local` e cole a chave depois de `OPENAI_API_KEY=` (sem aspas, sem espaços).

**Se a chave vazar** (print, commit, chat): vá em API keys e clique em **revoke** na hora. Depois crie outra. Robôs varrem o GitHub atrás de chaves e gastam seu crédito em minutos.

## Passo 2: a primeira pergunta de verdade

💰 **Custo:** cerca de R$ 0,05 a R$ 0,25 por pergunta.

```bash
npm run pergunta
npm run pergunta -- "qual a melhor pizzaria em Lagoa Santa?"
```

Compare o custo que aparece no final com o painel **Usage** da OpenAI no dia seguinte. O painel é a verdade; o nosso cálculo é uma estimativa.

---

## Os conceitos

### O que é uma API
Pense num restaurante. Você (o código) não entra na cozinha (os servidores da OpenAI). Você faz o pedido ao garçom (a API) num formato combinado, e ele traz o prato (a resposta) num formato combinado. "API" é esse combinado: que endereço chamar, o que mandar, o que volta.

Toda chamada tem um **código HTTP** na volta:

| Código | Significa | No Citado |
|---|---|---|
| 200 | Deu certo | Resposta chegou |
| 401 | Não sei quem é você | Chave errada ou revogada |
| 404 | Isso não existe | Nome do modelo errado |
| 429 | Calma aí | Sem crédito, limite de gasto, ou rápido demais |

O `explicarErro()` em `scripts/pergunta.ts` traduz esses códigos para você.

### Chave secreta
A chave é uma senha que diz "pode cobrar desta conta". Por isso:
- Ela mora no `.env.local`, que está no `.gitignore` (o Git finge que ele não existe).
- O `.env.example` vai para o Git, mas só com os NOMES das variáveis, sem valores.
- Na Semana 3, quando houver página web: a chave só pode ser usada no **servidor**. Código que roda no navegador é visível para qualquer um (aperte F12 em qualquer site e veja). No Next.js, variável com `NEXT_PUBLIC_` vai para o navegador, então **nunca** coloque segredo com esse prefixo.

### JSON
É o formato em que a resposta volta: texto organizado em chaves `{ }` (objetos, com nome: valor) e colchetes `[ ]` (listas, em ordem).

```json
{
  "status": "completed",
  "output": [
    { "type": "web_search_call", "action": { "type": "search", "queries": ["..."] } },
    { "type": "message", "content": [ { "type": "output_text", "text": "..." } ] }
  ]
}
```

No código: `JSON.parse(texto)` transforma texto em objeto; `JSON.stringify(objeto, null, 2)` faz o contrário (o `2` é o recuo, para ficar legível).

Repare que `output` é uma **lista de passos**: primeiro a IA buscou, talvez buscou de novo, e só no fim escreveu a mensagem. Por isso `lerRespostaOpenAI()` percorre a lista com um `for` e olha o `type` de cada item.

### Tokens e custo
A OpenAI cobra três coisas separadas:

1. **Tokens de entrada:** sua pergunta + todo o texto das páginas que a busca trouxe. É por isso que uma pergunta de 10 palavras vira ~9.000 tokens de entrada.
2. **Tokens de saída:** a resposta + o "raciocínio" interno do modelo (que você não vê, mas paga).
3. **Cada busca na web:** US$ 0,01 por busca.

Fazendo a conta do exemplo, com `gpt-6-luna`:

| Parte | Conta | US$ |
|---|---|---|
| 2 buscas | 2 × 0,01 | 0,0200 |
| 9.200 tokens de entrada | 9.200 × 0,10 ÷ 1.000.000 | 0,0009 |
| 850 tokens de saída | 850 × 0,50 ÷ 1.000.000 | 0,0004 |
| **Total** | | **0,0213 ≈ R$ 0,12** |

**94% do custo é a busca.** Trocar para um modelo mais barato quase não muda nada; o que muda o custo é **quantas buscas** e **quantas perguntas** você faz. Por isso existe o `OPENAI_MAX_BUSCAS`.

### Por que a localização importa
Se você não disser onde a pessoa está, a OpenAI assume que ela está **nos Estados Unidos**. Para negócio local isso estraga tudo. Por isso `user_location` vai com `country: "BR"`, cidade e estado.

### Por que a pergunta vai "pura"
Não colocamos nenhuma instrução junto da pergunta (nada de "considere a Clínica X"). O Citado mede o que a IA responde **sozinha**, como responderia a um cliente de verdade. Se a gente empurrar, a medição vira mentira.

---

## Arquivo por arquivo

| Arquivo | O que faz | Conceito |
|---|---|---|
| `package.json` | Lista as dependências e os atalhos `npm run ...`. `"private": true` impede publicar no npm sem querer. `"type": "module"` liga o `import` moderno. | Dependências |
| `tsconfig.json` | Regras do TypeScript. `strict` = o mais exigente, pega mais erros antes de rodar. | Tipos |
| `.gitignore` | O que o Git ignora: `node_modules`, `.env.local`, `saidas/`. | Segredos |
| `.env.example` | Molde das variáveis, sem valores. | Segredos |
| `lib/config.ts` | Lê o `.env.local` e reclama em português se faltar algo. | Configuração |
| `lib/precos.ts` | Tabela de preços e a função `custoOpenAI()`. | Custo |
| `lib/openai.ts` | `perguntarOpenAI()` chama a API (gasta); `lerRespostaOpenAI()` lê o JSON (não gasta). | API, JSON |
| `scripts/pergunta.ts` | O programa que você roda: pega a pergunta do terminal, chama, mostra e salva. | Terminal |
| `exemplos/resposta-openai-exemplo.json` | Resposta fictícia no formato real, para testar de graça. | Testes |

**Por que `lib/` e `scripts/` separados?** Na Semana 3 a página do Next.js vai usar o MESMO `lib/openai.ts`. Só o "jeito de chamar" muda (terminal hoje, página web depois).

---

## Exercícios (curtos)

**0. Salvar o projeto no Git (5 min).** Na pasta `citado`, rode `git init`, depois `git status`. Confira que `.env.local` e `node_modules` NÃO aparecem na lista. Então `git add .` e `git commit -m "semana 1: primeira pergunta"`.

**1. Ler JSON (10 min).** Abra o JSON do exemplo em `saidas/` e responda, escrevendo o "caminho" até cada coisa (ex.: `bruto.status`):
- a) Onde está o texto da resposta?
- b) Qual foi a 2ª busca que a IA fez?
- c) Quantos dos tokens de saída foram "raciocínio"?

**2. Sua primeira função (20 min).** Crie `lib/citacao.ts` com:
```ts
export function foiCitado(texto: string, nomeDoNegocio: string): boolean
```
Ela deve ignorar maiúsculas e acentos: `foiCitado("...Clínica Sorriso...", "clinica sorriso")` → `true`.
Dica: pesquise `.toLowerCase()` e `.normalize("NFD")`.
Pergunta para pensar (não precisa resolver): e se o negócio se chama "Sorriso" e a resposta fala "sorriso bonito"? Isso é um **falso positivo**. Como você evitaria?

**3. Conta de padaria (10 min, papel e caneta).** Use o custo REAL da sua primeira pergunta (ou R$ 0,12 do exemplo):
- a) Quanto custa 1 diagnóstico grátis com 15 perguntas × 3 repetições, só na OpenAI?
- b) E os 20 diagnósticos do plano de vendas?
- c) Um cliente do plano semanal com 10 perguntas × 2 repetições, 4 semanas por mês. Sobra quanto de R$ 49?

**4. Experimento (💰 ~R$ 0,60).** Rode a mesma pergunta 3 vezes. A lista de negócios muda? A ordem muda? Isso explica por que o Citado repete cada pergunta.

**5. Segurança (2 linhas).** Você deu commit no `.env.local` sem querer e subiu para o GitHub. O que você faz primeiro? (Dica: apagar o arquivo do repositório NÃO basta. Por quê?)

Quando terminar, me mande suas respostas e o código do exercício 2. Eu corrijo e seguimos.

---

## Próximo passo
Ligar o Gemini (`lib/gemini.ts`) devolvendo o mesmo formato `RespostaIA`, usar sua `foiCitado()` nas duas respostas e descobrir a **posição** em que o negócio aparece na lista.
