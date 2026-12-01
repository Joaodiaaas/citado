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
    console.log(`   ID: ${p.id}`);
    console.log(`   Rodar: npm run diagnostico -- --negocio "${p.negocio}" --cidade "${p.cidade}" --categoria "${p.categoria}"\n`);
  }
}
