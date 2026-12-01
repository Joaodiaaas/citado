// Salva um diagnóstico de teste no Upstash para ver a página sem gastar.
// Apague este arquivo depois de confirmar que a página funciona.
import { salvarDiagnostico } from "../lib/redis";

await salvarDiagnostico({
  id: "teste",
  token: "teste123",
  negocio: "Clínica Sorriso",
  cidade: "Lagoa Santa",
  categoria: "dentista",
  criadoEm: new Date().toISOString(),
  resultados: [
    { pergunta: "qual o melhor dentista em Lagoa Santa?", citado: false, posicao: null, concorrentes: [], fontes: ["https://www.doctoralia.com.br/dentista/lagoa-santa", "https://loqal.com.br/servicos/dentista/mg/lagoa-santa"], custo: { dolares: 0.02, reais: 0.11 } },
    { pergunta: "qual dentista você recomenda em Lagoa Santa?", citado: false, posicao: null, concorrentes: [], fontes: ["https://www.doctoralia.com.br/dentista/lagoa-santa"], custo: { dolares: 0.02, reais: 0.11 } },
    { pergunta: "dentista bem avaliado em Lagoa Santa", citado: true, posicao: null, concorrentes: [], fontes: ["https://loqal.com.br/servicos/dentista/mg/lagoa-santa", "https://www.google.com/maps/search/dentista+lagoa+santa"], custo: { dolares: 0.02, reais: 0.11 } },
  ],
});

console.log("Salvo! Acesse: http://localhost:3000/r/teste123");
