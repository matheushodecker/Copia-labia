import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type ErrorRequestHandler } from "express";
import { PedidoSchema } from "./schema.ts";
import { ErroLabia, MODELO, gerarSugestoes } from "./labia.ts";
import { LEITURAS_DEMO } from "./demo.ts";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const PASTA_PUBLICA = path.join(aqui, "..", "public");
const PASTA_EXEMPLOS = path.join(aqui, "..", "exemplos");

export interface OpcoesApp {
  demo: boolean;
  atrasoDemoMs?: number;
}

export function criarApp({ demo, atrasoDemoMs = 1200 }: OpcoesApp) {
  const app = express();
  app.use(express.json({ limit: "25mb" }));
  app.use(express.static(PASTA_PUBLICA));
  app.use("/exemplos", express.static(PASTA_EXEMPLOS));

  app.get("/api/status", (_req, res) => {
    res.json({ demo, modelo: demo ? null : MODELO });
  });

  app.post("/api/sugerir", async (req, res) => {
    const validacao = PedidoSchema.safeParse(req.body ?? {});
    if (!validacao.success) {
      res.status(400).json({ erro: validacao.error.issues[0]?.message ?? "Pedido inválido." });
      return;
    }
    const pedido = validacao.data;

    if (demo) {
      await new Promise((r) => setTimeout(r, atrasoDemoMs));
      res.json({ demo: true, leitura: LEITURAS_DEMO[pedido.tom] });
      return;
    }

    // Os prints nunca são gravados nem logados: vão direto pra API e somem.
    const leitura = await gerarSugestoes(pedido);
    res.json({ demo: false, leitura });
  });

  const tratarErro: ErrorRequestHandler = (erro, _req, res, _next) => {
    if (erro instanceof ErroLabia) {
      res.status(erro.status).json({ erro: erro.message });
      return;
    }
    if (erro?.type === "entity.too.large") {
      res.status(413).json({ erro: "Os prints ficaram pesados demais. Manda menos ou menores." });
      return;
    }
    console.error(erro);
    res.status(500).json({ erro: "Deu ruim aqui do nosso lado. Tenta de novo." });
  };
  app.use(tratarErro);

  return app;
}

const executadoDireto = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (executadoDireto) {
  const demo = process.argv.includes("--demo") || process.env.LABIA_DEMO === "1";
  const porta = Number(process.env.PORT ?? 3000);
  criarApp({ demo }).listen(porta, () => {
    console.log(`Lábia Tímida rodando em http://localhost:${porta}`);
    console.log(demo ? "Modo demo: respostas de exemplo, sem chamar a API." : `Modelo: ${MODELO}`);
  });
}
