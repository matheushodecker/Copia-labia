import { z } from "zod";

/**
 * Formato da resposta que o Claude devolve (structured output).
 * Os nomes ficam em português porque vão direto pra interface.
 */

export const NIVEIS = ["casco", "passinho", "coragem"] as const;
export const TEMPERATURAS = ["gelado", "morno", "quente", "pegando_fogo"] as const;
export const MOMENTOS = ["agora", "em_breve", "ainda_nao"] as const;
export const OBJETIVOS = ["continuar", "chamar_pra_sair", "reviver", "nao_sei"] as const;
export const TONS = ["natural", "entrelinhas", "flerte", "sincero"] as const;

export type Objetivo = (typeof OBJETIVOS)[number];
export type Tom = (typeof TONS)[number];

export const RespostaSugeridaSchema = z.object({
  nivel: z
    .enum(NIVEIS)
    .describe("casco = zero risco; passinho = um pouco mais pessoal; coragem = o passo que mais avança"),
  texto: z.string().describe("A mensagem pronta pra mandar, no estilo de escrita do usuário"),
  por_que: z.string().describe("Uma frase curta explicando por que essa mensagem funciona"),
});

export const LeituraSchema = z.object({
  entendi_o_print: z
    .boolean()
    .describe("false se a imagem/texto não for uma conversa legível"),
  clima: z.object({
    temperatura: z.enum(TEMPERATURAS),
    resumo: z.string().describe("1-2 frases sobre o que está rolando na conversa"),
    sinais: z.array(z.string()).describe("Sinais concretos vistos na conversa (2 a 4)"),
  }),
  seu_jeito: z
    .string()
    .describe("Como o usuário escreve (tamanho, gírias, emoji, pontuação), observado nas mensagens dele"),
  sobre_o_tom: z
    .string()
    .describe("Uma frase sobre como o tom pedido cabe na conversa agora. String vazia se o tom for natural"),
  respostas: z
    .array(RespostaSugeridaSchema)
    .describe("Exatamente 3 respostas, uma por nível, na ordem casco, passinho, coragem"),
  ponte_pro_encontro: z.object({
    momento: z.enum(MOMENTOS),
    dica: z.string().describe("Por que é (ou não é) hora de chamar pra sair"),
    convite: z
      .string()
      .describe("Um convite leve, com saída fácil pros dois lados. String vazia se momento = ainda_nao"),
  }),
  respira: z.string().describe("Uma frase curta e realista pra baixar a ansiedade"),
  alerta: z
    .string()
    .nullable()
    .describe("Aviso honesto quando a outra pessoa mostrou desinteresse, pediu espaço ou disse não. null se não houver"),
});

export type Leitura = z.infer<typeof LeituraSchema>;

/** O que o navegador manda pro servidor. */
export const PedidoSchema = z
  .object({
    imagens: z
      .array(z.string())
      .max(4, "Manda no máximo 4 prints por vez.")
      .default([]),
    conversaTexto: z.string().max(20_000).default(""),
    objetivo: z.enum(OBJETIVOS).default("nao_sei"),
    tom: z.enum(TONS).default("natural"),
    contexto: z.string().max(1_000).default(""),
  })
  .refine((p) => p.imagens.length > 0 || p.conversaTexto.trim().length > 0, {
    message: "Manda pelo menos um print ou cola o texto da conversa.",
  });

export type Pedido = z.infer<typeof PedidoSchema>;
