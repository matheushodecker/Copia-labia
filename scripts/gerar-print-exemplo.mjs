// Gera exemplos/conversa-exemplo.png: um print fictício de conversa pra testar o app.
// Precisa do Playwright instalado (npx playwright install chromium) — não é dependência do app.
// Uso: node scripts/gerar-print-exemplo.mjs

import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const aqui = path.dirname(fileURLToPath(import.meta.url));
const saida = path.join(aqui, "..", "exemplos", "conversa-exemplo.png");

// [quem, texto, hora]  quem: "ela" (esquerda) ou "eu" (direita)
const conversa = [
  ["ela", "kkkkk sério que vc nunca foi no festival de food truck?", "21:02"],
  ["eu", "nunca fui não kkk", "21:04"],
  ["ela", "mds vc tá perdendo muito", "21:04"],
  ["ela", "o de domingo passado tinha um de pastel de feira gourmet 😭", "21:05"],
  ["eu", "pastel gourmet?? parece pecado", "21:09"],
  ["ela", "é pecado e eu cometeria de novo kkkk", "21:09"],
  ["ela", "e vc faz o que da vida além de não ir em festival?", "21:10"],
];

const bolhas = conversa
  .map(([quem, texto, hora]) => `<div class="msg ${quem}"><span>${texto}</span><small>${hora}</small></div>`)
  .join("");

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, Roboto, sans-serif; background: #ece5dd; height: 100vh; display: flex; flex-direction: column; }
  header { background: #3b3f5c; color: #fff; padding: 14px 16px; display: flex; align-items: center; gap: 12px; }
  .avatar { width: 40px; height: 40px; border-radius: 50%; background: #e9a6b8; display: grid; place-items: center; font-weight: 700; color: #5a2333; }
  header b { display: block; font-size: 17px; } header small { opacity: .75; font-size: 13px; }
  main { flex: 1; padding: 16px 12px; display: flex; flex-direction: column; gap: 6px; justify-content: flex-end; }
  .msg { max-width: 78%; padding: 8px 10px 6px; border-radius: 12px; font-size: 16px; line-height: 1.35; box-shadow: 0 1px 1px rgba(0,0,0,.08); }
  .msg small { display: block; text-align: right; font-size: 11px; color: #777; margin-top: 2px; }
  .ela { align-self: flex-start; background: #fff; border-top-left-radius: 4px; }
  .eu { align-self: flex-end; background: #d4e8ff; border-top-right-radius: 4px; }
  footer { background: #f6f6f6; padding: 10px 12px; display: flex; gap: 8px; }
  footer div { flex: 1; background: #fff; border-radius: 20px; padding: 10px 14px; color: #999; font-size: 15px; }
</style></head><body>
  <header><div class="avatar">B</div><div><b>Bia</b><small>online</small></div></header>
  <main>${bolhas}</main>
  <footer><div>Mensagem</div></footer>
</body></html>`;

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2 });
await pagina.setContent(html);
await pagina.screenshot({ path: saida });
await navegador.close();
console.log(`Print salvo em ${saida}`);
