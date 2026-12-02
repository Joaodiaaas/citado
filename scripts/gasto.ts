// scripts/gasto.ts
// Mostra o gasto de prospecção do mês e quantos diagnósticos ainda cabem no orçamento.
//
// Como usar:
//   npm run gasto

import { buscarGastoMes, buscarOrcamento } from "../lib/redis";
import { DOLAR_EM_REAIS } from "../lib/precos";

const gastoUsd   = await buscarGastoMes();
const orcamento  = await buscarOrcamento();
const restanteUsd = Math.max(0, orcamento - gastoUsd);

// Custo estimado por diagnóstico:
//   curto:    5 perguntas × 1 rep × $0,01 = $0,05
//   completo: 20 perguntas × 2 rep × $0,01 = $0,40
const CUSTO_CURTO    = 5 * 1 * 0.01;
const CUSTO_COMPLETO = 20 * 2 * 0.01;

const diagCurtoRestantes    = Math.floor(restanteUsd / CUSTO_CURTO);
const diagCompletoRestantes = Math.floor(restanteUsd / CUSTO_COMPLETO);

const mesAtual = new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

console.log(`\n📊 GASTO DE PROSPECÇÃO — ${mesAtual}`);
console.log(`${"─".repeat(44)}`);
console.log(`   Gasto do mês:  US$ ${gastoUsd.toFixed(2)} ≈ R$ ${(gastoUsd * DOLAR_EM_REAIS).toFixed(2)}`);
console.log(`   Orçamento:     US$ ${orcamento.toFixed(2)}`);
console.log(`   Restante:      US$ ${restanteUsd.toFixed(2)} ≈ R$ ${(restanteUsd * DOLAR_EM_REAIS).toFixed(2)}`);
console.log(`${"─".repeat(44)}`);
console.log(`   Diagnósticos curtos   restantes: ~${diagCurtoRestantes} (US$ ${CUSTO_CURTO.toFixed(2)} cada)`);
console.log(`   Diagnósticos completos restantes: ~${diagCompletoRestantes} (US$ ${CUSTO_COMPLETO.toFixed(2)} cada)`);
console.log();
