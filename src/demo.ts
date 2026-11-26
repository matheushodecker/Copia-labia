import type { Leitura, Tom } from "./schema.ts";

/**
 * Respostas fixas usadas no modo demo (`npm run demo`), pra testar a interface sem chave da API.
 * Uma por tom, todas correspondendo ao print de exemplo em exemplos/conversa-exemplo.png.
 */
const NATURAL: Leitura = {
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
  sobre_o_tom: "",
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

const ENTRELINHAS: Leitura = {
  ...NATURAL,
  sobre_o_tom:
    "Dá pra flertar nas entrelinhas: ela já tá te zoando e puxando assunto, então uma provocação leve combina.",
  respostas: [
    {
      nivel: "casco",
      texto: "kkkk [o que você faz]. mas pelo visto minha vida tá precisando de mais festival e pastel gourmet",
      por_que: "Responde e dá a entender que topa entrar no mundo dela, sem dizer nada demais.",
    },
    {
      nivel: "passinho",
      texto: "kkk [o que você faz]. mas tô achando que vc é perigosa, fica aí recomendando pecado pros outros",
      por_que: "Provocação carinhosa sobre ela, não sobre o pastel. O interesse fica no subtexto e dá pra dizer que é zoeira.",
    },
    {
      nivel: "coragem",
      texto: "kkk [o que você faz]. mas assim, se for pra cometer esse pecado eu só vou com guia",
      por_que: "É um convite disfarçado: ela entende se quiser entender, e dá pra levar na brincadeira se não quiser.",
    },
  ],
  ponte_pro_encontro: {
    momento: "agora",
    dica: "Dá pra chamar sem chamar: um convite em tom de brincadeira deixa a porta aberta pra ela entrar se quiser.",
    convite: "se tiver festival no fim de semana me avisa, preciso de alguém experiente nesse pecado kkk",
  },
  respira: "Se ela não pegar a indireta, tudo bem: era brincadeira e o papo segue normal.",
};

const FLERTE: Leitura = {
  ...NATURAL,
  sobre_o_tom:
    "O clima aguenta flerte aberto: ela tá engajada, rindo e perguntando de você. Só não despeja tudo de uma vez.",
  respostas: [
    {
      nivel: "casco",
      texto: "kkk [o que você faz]. mas sinceramente conversar com vc tá mais divertido que qualquer festival",
      por_que: "Diz com todas as letras que você curte falar com ela, sem exagero e sem pedir nada em troca.",
    },
    {
      nivel: "passinho",
      texto: "kkk [o que você faz]. e confesso que fico rindo das suas mensagens aqui, o que é meio vergonhoso",
      por_que:
        "Admitir uma vergonhinha é charmoso e combina com tímido: é sincero e deixa ela à vontade pra responder no mesmo tom.",
    },
    {
      nivel: "coragem",
      texto: "kkk [o que você faz]. mas sendo bem sincero: quero ir nesse festival, mas quero mais ainda ir com vc",
      por_que: "Deixa o interesse e o convite claros. Ela tem liberdade pra responder, e você para de ficar adivinhando.",
    },
  ],
  ponte_pro_encontro: {
    momento: "agora",
    dica: "Com flerte aberto, o convite pode ser direto. O gancho do festival deixa tudo leve.",
    convite: "bora no próximo festival? vc escolhe o pastel e eu pago, justo né kkk",
  },
  respira: "Mostrar interesse não é se expor demais. Se ela não entrar no flerte, você ainda tem uma conversa boa.",
};

const SINCERO: Leitura = {
  ...NATURAL,
  sobre_o_tom:
    "Dá pra ser sincero: ela tá engajada e curtindo o papo. Ainda é começo, então uma verdade leve cabe melhor que uma declaração gigante.",
  respostas: [
    {
      nivel: "casco",
      texto: "kkk [o que você faz]. e falando sério, essa conversa foi a melhor parte do meu dia",
      por_que: "Uma verdade pequena e concreta. Mostra o que você sente sem colocar peso nenhum nela.",
    },
    {
      nivel: "passinho",
      texto: "kkk [o que você faz]. na real, eu adoro conversar com vc. de verdade",
      por_que: "Diz com todas as letras, sem ironia pra se esconder atrás. Simples assim já é muito.",
    },
    {
      nivel: "coragem",
      texto:
        "kkk [o que você faz]. e vou falar a verdade: tô gostando muito de você. não precisa responder nada sobre isso agora, só não queria esconder",
      por_que: "Declara o que sente e tira a pressão dela na mesma mensagem. É sincero sem cobrar nada.",
    },
  ],
  ponte_pro_encontro: {
    momento: "agora",
    dica: "Depois de uma verdade dessas, um convite simples fecha bem: mostra que é sério sem cobrar resposta.",
    convite: "e se vc topar, queria muito ir nesse festival com vc. sem pressão nenhuma",
  },
  respira: "Falar a verdade com calma não é se expor demais. A resposta dela não muda o fato de que foi coragem sua.",
};

export const LEITURAS_DEMO: Record<Tom, Leitura> = {
  natural: NATURAL,
  entrelinhas: ENTRELINHAS,
  flerte: FLERTE,
  sincero: SINCERO,
};
