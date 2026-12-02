import { listarSolicitacoes } from "../lib/redis";

const pedidos = await listarSolicitacoes(10);

if (pedidos.length === 0) {
  console.log("Nenhum pedido ainda.");
} else {
  console.log(`\n${pedidos.length} pedido(s) recebido(s):\n`);
  for (const p of pedidos) {
    const data = new Date(p.criadaEm).toLocaleString("pt-BR");
    console.log(`📋 ${p.negocio} — ${p.categoria} em ${p.cidade}`);
    console.log(`   Contato: ${p.contato}`);
    console.log(`   Recebido em: ${data}`);
    if (p.token) {
      console.log(`   Token: ${p.token}`);
      console.log(`   Link do cliente: https://citado-nu.vercel.app/r/${p.token}`);
      console.log(`   Rodar: npm run diagnostico -- --negocio "${p.negocio}" --cidade "${p.cidade}" --categoria "${p.categoria}" --token ${p.token}`);
    } else {
      console.log(`   ⚠️  Sem token (pedido antigo). Rodar sem --token gera link novo:`);
      console.log(`   Rodar: npm run diagnostico -- --negocio "${p.negocio}" --cidade "${p.cidade}" --categoria "${p.categoria}"`);
    }
    console.log();
  }
}
