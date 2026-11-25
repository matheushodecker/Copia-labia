import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { LeituraSchema, type Leitura, type Pedido } from "./schema.ts";
import { SYSTEM_PROMPT, montarInstrucao } from "./prompt.ts";

export const MODELO = process.env.LABIA_MODEL ?? "claude-opus-5-5";

const TIPOS_ACEITOS = ["image/png", "image/jpeg", "image/webp", "image/gif"] as const;
type TipoImagem = (typeof TIPOS_ACEITOS)[number];
const MAX_BYTES_IMAGEM = 5 * 1024 * 1024;

/** Erro com mensagem amigável e status HTTP, pra devolver direto pro navegador. */
export class ErroLabia extends Error {
  status: number;
  constructor(mensagem: string, status = 400) {
    super(mensagem);
    this.status = status;
  }
}

export function lerDataUrl(dataUrl: string): { tipo: TipoImagem; base64: string } {
  const m = /^data:([^;,]+);base64,(.+)$/s.exec(dataUrl);
  if (!m) throw new ErroLabia("Não consegui ler uma das imagens. Tenta mandar o print de novo.");
  const tipo = m[1].toLowerCase();
  if (!(TIPOS_ACEITOS as readonly string[]).includes(tipo)) {
    throw new ErroLabia("Formato de imagem não suportado. Usa PNG, JPG, WEBP ou GIF.");
  }
  const base64 = m[2].replace(/\s/g, "");
  const bytes = Math.floor((base64.length * 3) / 4);
  if (bytes > MAX_BYTES_IMAGEM) {
    throw new ErroLabia("Um dos prints passou de 5 MB. Tenta um print menor.");
  }
  return { tipo: tipo as TipoImagem, base64 };
}

export function montarConteudo(pedido: Pedido): Anthropic.Beta.BetaContentBlockParam[] {
  const blocos: Anthropic.Beta.BetaContentBlockParam[] = [];
  pedido.imagens.forEach((dataUrl, i) => {
    const { tipo, base64 } = lerDataUrl(dataUrl);
    if (pedido.imagens.length > 1) {
      blocos.push({ type: "text", text: `Print ${i + 1} de ${pedido.imagens.length}:` });
    }
    blocos.push({ type: "image", source: { type: "base64", media_type: tipo, data: base64 } });
  });
  blocos.push({
    type: "text",
    text: montarInstrucao(
      pedido.objetivo,
      pedido.tom,
      pedido.contexto,
      pedido.imagens.length > 0,
      pedido.conversaTexto,
    ),
  });
  return blocos;
}

/** O pedaço da resposta da API que importa pra gente. */
export interface RespostaClaude {
  stop_reason: string | null;
  parsed_output?: Leitura | null;
}

export function interpretarResposta(resposta: RespostaClaude): Leitura {
  if (resposta.stop_reason === "refusal") {
    throw new ErroLabia(
      "O modelo preferiu não ajudar com essa conversa. Se achar que foi engano, tenta com outro print.",
      422,
    );
  }
  if (resposta.stop_reason === "max_tokens") {
    throw new ErroLabia("A resposta ficou grande demais e foi cortada. Tenta de novo.", 502);
  }
  const leitura = resposta.parsed_output;
  if (!leitura) {
    throw new ErroLabia("Não consegui entender a resposta do modelo. Tenta de novo.", 502);
  }
  return leitura;
}

export async function gerarSugestoes(pedido: Pedido, client: Anthropic = new Anthropic()): Promise<Leitura> {
  const conteudo = montarConteudo(pedido);

  let resposta;
  try {
    resposta = await client.beta.messages.parse({
      model: MODELO,
      max_tokens: 16000,
      // Se o modelo recusar por política, a API tenta de novo num modelo de reserva.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "medium",
        format: betaZodOutputFormat(LeituraSchema),
      },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: conteudo }],
    });
  } catch (erro) {
    throw traduzirErroApi(erro);
  }

  return interpretarResposta(resposta);
}

function traduzirErroApi(erro: unknown): Error {
  if (erro instanceof Anthropic.AuthenticationError || erro instanceof Anthropic.PermissionDeniedError) {
    return new ErroLabia(
      "O servidor não tem uma chave da API do Claude válida. Configura ANTHROPIC_API_KEY ou roda `npm run demo`.",
      500,
    );
  }
  if (erro instanceof Anthropic.RateLimitError) {
    return new ErroLabia("Muita gente pedindo ao mesmo tempo. Espera uns segundos e tenta de novo.", 429);
  }
  if (erro instanceof Anthropic.BadRequestError) {
    return new ErroLabia(`A API recusou o pedido: ${erro.message}`, 400);
  }
  if (erro instanceof Anthropic.APIConnectionError) {
    return new ErroLabia("Não consegui falar com a API do Claude. Confere a internet do servidor.", 502);
  }
  if (erro instanceof Anthropic.APIError) {
    return new ErroLabia(`Erro na API do Claude (${erro.status ?? "?"}). Tenta de novo.`, 502);
  }
  return erro instanceof Error ? erro : new Error(String(erro));
}
