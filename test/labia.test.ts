import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type Anthropic from "@anthropic-ai/sdk";
import { LeituraSchema, PedidoSchema, TONS } from "../src/schema.ts";
import { LEITURAS_DEMO } from "../src/demo.ts";
import { ErroLabia, MODELO, gerarSugestoes, interpretarResposta, lerDataUrl, montarConteudo } from "../src/labia.ts";
import { criarApp } from "../src/server.ts";

const LEITURA_DEMO = LEITURAS_DEMO.natural;
const PNG_1PX =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

test("respostas do modo demo seguem o schema, uma por tom", () => {
  for (const tom of TONS) {
    const leitura = LEITURAS_DEMO[tom];
    assert.doesNotThrow(() => LeituraSchema.parse(leitura), tom);
    assert.deepEqual(
      leitura.respostas.map((r) => r.nivel),
      ["casco", "passinho", "coragem"],
    );
    assert.equal(leitura.sobre_o_tom === "", tom === "natural", `sobre_o_tom de ${tom}`);
  }
});

test("pedido sem print e sem texto é recusado", () => {
  const r = PedidoSchema.safeParse({});
  assert.equal(r.success, false);
});

test("pedido com mais de 4 prints é recusado", () => {
  const r = PedidoSchema.safeParse({ imagens: Array(5).fill(PNG_1PX) });
  assert.equal(r.success, false);
});

test("pedido só com texto usa objetivo e tom padrão", () => {
  const r = PedidoSchema.parse({ conversaTexto: "Bia: oi" });
  assert.equal(r.objetivo, "nao_sei");
  assert.equal(r.tom, "natural");
  assert.deepEqual(r.imagens, []);
});

test("pedido com tom desconhecido é recusado", () => {
  const r = PedidoSchema.safeParse({ conversaTexto: "Bia: oi", tom: "cantada_pesada" });
  assert.equal(r.success, false);
});

test("lerDataUrl aceita PNG e recusa formatos estranhos", () => {
  assert.equal(lerDataUrl(PNG_1PX).tipo, "image/png");
  assert.throws(() => lerDataUrl("data:image/bmp;base64,AAAA"), ErroLabia);
  assert.throws(() => lerDataUrl("nao-e-data-url"), ErroLabia);
});

test("montarConteudo numera vários prints e inclui contexto e texto colado", () => {
  const pedido = PedidoSchema.parse({
    imagens: [PNG_1PX, PNG_1PX],
    conversaTexto: "Bia: e vc?",
    objetivo: "chamar_pra_sair",
    tom: "entrelinhas",
    contexto: "a gente se conheceu na facul",
  });
  const blocos = montarConteudo(pedido);
  assert.deepEqual(
    blocos.map((b) => b.type),
    ["text", "image", "text", "image", "text"],
  );
  const instrucao = blocos.at(-1);
  assert.ok(instrucao?.type === "text");
  assert.match(instrucao.text, /Print|prints/);
  assert.match(instrucao.text, /<contexto>\na gente se conheceu na facul\n<\/contexto>/);
  assert.match(instrucao.text, /<conversa>\nBia: e vc\?\n<\/conversa>/);
  assert.match(instrucao.text, /chamar pra sair/);
  assert.match(instrucao.text, /Tom que eu quero: entrelinhas/);
});

test("interpretarResposta trata recusa, corte e saída vazia", () => {
  assert.throws(() => interpretarResposta({ stop_reason: "refusal" }), (e: unknown) => e instanceof ErroLabia && e.status === 422);
  assert.throws(() => interpretarResposta({ stop_reason: "max_tokens" }), ErroLabia);
  assert.throws(() => interpretarResposta({ stop_reason: "end_turn", parsed_output: null }), ErroLabia);
  assert.equal(interpretarResposta({ stop_reason: "end_turn", parsed_output: LEITURA_DEMO }), LEITURA_DEMO);
});

test("gerarSugestoes manda o pedido certo pra API", async () => {
  let recebido: Record<string, unknown> | undefined;
  const clienteFalso = {
    beta: {
      messages: {
        parse: async (params: Record<string, unknown>) => {
          recebido = params;
          return { stop_reason: "end_turn", parsed_output: LEITURA_DEMO };
        },
      },
    },
  } as unknown as Anthropic;

  const pedido = PedidoSchema.parse({ imagens: [PNG_1PX] });
  const leitura = await gerarSugestoes(pedido, clienteFalso);

  assert.equal(leitura, LEITURA_DEMO);
  assert.ok(recebido);
  assert.equal(recebido.model, MODELO);
  assert.equal(recebido.fallbacks, "default");
  assert.deepEqual(recebido.betas, ["server-side-fallback-2026-07-01"]);
  assert.equal((recebido.output_config as { effort: string }).effort, "medium");
  assert.equal(typeof recebido.system, "string");
});

test("servidor em modo demo responde e valida o pedido", async (t) => {
  const servidor = criarApp({ demo: true, atrasoDemoMs: 0 }).listen(0);
  t.after(() => servidor.close());
  await new Promise((r) => servidor.once("listening", r));
  const base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;

  const status = await fetch(`${base}/api/status`).then((r) => r.json());
  assert.equal(status.demo, true);

  const vazio = await fetch(`${base}/api/sugerir`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(vazio.status, 400);

  const ok = await fetch(`${base}/api/sugerir`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversaTexto: "Bia: e vc faz o que da vida?" }),
  });
  assert.equal(ok.status, 200);
  const dados = await ok.json();
  assert.equal(dados.demo, true);
  assert.equal(dados.leitura.respostas.length, 3);
  assert.equal(dados.leitura.sobre_o_tom, "");

  const flerte = await fetch(`${base}/api/sugerir`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversaTexto: "Bia: e vc faz o que da vida?", tom: "flerte" }),
  }).then((r) => r.json());
  assert.deepEqual(flerte.leitura, LEITURAS_DEMO.flerte);

  const pagina = await fetch(`${base}/`);
  assert.equal(pagina.status, 200);
  const exemplo = await fetch(`${base}/exemplos/conversa-exemplo.png`);
  assert.equal(exemplo.headers.get("content-type"), "image/png");
});
