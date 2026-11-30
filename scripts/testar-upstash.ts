// scripts/testar-upstash.ts
// Testa se a conexão com o Upstash está funcionando.
// Roda com: npm run checar && npx tsx scripts/testar-upstash.ts

import { Redis } from "@upstash/redis";
import { config } from "../lib/config";

const redis = new Redis({ url: config.upstashUrl(), token: config.upstashToken() });

await redis.set("teste", "citado funcionando");
const valor = await redis.get("teste");
console.log("✅ Conexão com Upstash OK:", valor);
await redis.del("teste");
