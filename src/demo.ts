import type { Leitura } from "./schema.ts";

/**
 * Resposta fixa usada no modo demo (`npm run demo`), pra testar a interface sem chave da API.
 * Ela corresponde ao print de exemplo em exemplos/conversa-exemplo.png.
 */
export const LEITURA_DEMO: Leitura = {
  entendi_o_print: true,
  clima: {
    temperatura: "quente",
    resumo:
      "A Bia tá puxando o papo: zoou você por nunca ter ido no festival, contou do pastel e terminou perguntando da sua vida. Isso é ela abrindo espaço pra você.",
    sinais: [
      "Ela faz pergunta de volta",
      "Manda várias mensagens seguidas",
      "Usa kkkk e emoji",
      "Ela mesma criou um gancho (o festival)",
    ],
  },
  seu_jeito: "Você escreve curtinho, tudo minúsculo, usa \"kkk\" e não usa emoji. Mantive assim.",
  respostas: [
    {
      nivel: "casco",
      texto: "kkkk justo. eu [o que você faz], e nas horas vagas pelo visto fico em casa perdendo pastel gourmet",
      por_que: "Responde a pergunta dela e já se zoa de leve, que combina com o tom que ela puxou.",
    },
    {
      nivel: "passinho",
      texto: "kkk [o que você faz]. mas agora fiquei curioso, qual foi o melhor pastel que vc já comeu nesses festivais?",
      por_que: "Pergunta específica sobre algo que ela gosta mostra que você prestou atenção e devolve a bola pra ela.",
    },
    {
      nivel: "coragem",
      texto: "kkk [o que você faz]. mas tá, me convenceu: no próximo festival vc me leva pra eu cometer esse pecado também?",
      por_que: "Usa a piada dela como convite. Fica leve, concreto e ela pode responder rindo sem pressão.",
    },
  ],
  ponte_pro_encontro: {
    momento: "agora",
    dica: "Ela mesma deu o gancho: festival que você nunca foi. Chamar pra ir junto é natural, não forçado.",
    convite: "quando tiver o próximo festival bora? se não der de boa, mas aí vc me deve a indicação do pastel kkk",
  },
  respira: "Ela tá te fazendo pergunta. Isso é convite pra você falar de você, não prova.",
  alerta: null,
};
