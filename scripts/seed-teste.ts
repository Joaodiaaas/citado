// Salva um diagnóstico de teste no Upstash. Apague depois de confirmar que a página funciona.
import { salvarDiagnostico } from "../lib/redis";

await salvarDiagnostico({
  id: "teste",
  token: "teste123",
  negocio: "Clínica Exemplo",
  cidade: "Lagoa Santa",
  categoria: "dentista",
  nota: 32,
  criadoEm: new Date().toISOString(),
  resultados: [
    { pergunta: "melhor dentista em Lagoa Santa",         categoria: "geral",   repeticao: 1, citado: false, posicao: null, trechoEncontrado: null,                                                              concorrentes: ["Odonto Center", "Dra. Ana Lima"],  fontes: ["https://www.doctoralia.com.br/dentista/lagoa-santa", "https://loqal.com.br/servicos/dentista/mg/lagoa-santa"], custo: { dolares: 0.01, reais: 0.055 } },
    { pergunta: "melhor dentista em Lagoa Santa",         categoria: "geral",   repeticao: 2, citado: false, posicao: null, trechoEncontrado: null,                                                              concorrentes: ["Clínica Sorrir", "Dr. Paulo Melo"], fontes: ["https://www.doctoralia.com.br/dentista/lagoa-santa"],                                                              custo: { dolares: 0.01, reais: 0.055 } },
    { pergunta: "dentista barato em Lagoa Santa",         categoria: "preço",   repeticao: 1, citado: true,  posicao: 2,    trechoEncontrado: "…A Clínica Exemplo oferece parcelamento sem juros e é bem avaliada…", concorrentes: ["Odonto Popular"],                   fontes: ["https://loqal.com.br/servicos/dentista/mg/lagoa-santa"],                                                             custo: { dolares: 0.01, reais: 0.055 } },
    { pergunta: "dentista aberto aos sábados em Lagoa Santa", categoria: "horário", repeticao: 1, citado: false, posicao: null, trechoEncontrado: null,                                                          concorrentes: ["Odonto Center"],                    fontes: ["https://www.google.com/maps/search/dentista+lagoa+santa"],                                                           custo: { dolares: 0.01, reais: 0.055 } },
  ],
});

console.log("Salvo! Acesse: http://localhost:3000/r/teste123");
