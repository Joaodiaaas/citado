import { Redis } from "@upstash/redis";
import { config } from "../lib/config";

const redis = new Redis({ url: config.upstashUrl(), token: config.upstashToken() });
const chaves = await redis.keys("relatorio:*");
if (chaves.length === 0) {
  console.log("Nenhum relatório salvo ainda.");
} else {
  for (const c of chaves) {
    const token = c.replace("relatorio:", "");
    console.log(`http://localhost:3000/r/${token}`);
  }
}
