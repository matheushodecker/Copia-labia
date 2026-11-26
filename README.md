# 🐢 Lábia Tímida

Prova de conceito: a "lábia de cachorro" (tira print da conversa, o app responde sozinho) adaptada pra quem é tímido.

Você manda o print da conversa com o crush e recebe:

- **Clima da conversa**: um termômetro (gelado → pegando fogo) com os sinais que o app viu no print.
- **Três respostas em níveis de coragem**: 🐢 no casco, 👣 um passinho, 🔥 coragem. Todas escritas imitando o **seu** jeito de escrever, e cada uma com um "por quê".
- **Tom à sua escolha**: natural, **flerte nas entrelinhas** (o interesse fica no subtexto e dá pra dizer que era brincadeira), **flerte** aberto (interesse claro, com leveza) ou **sincero** (diz o que sente com palavras simples, sem jogo e sem cobrar resposta). O app também diz se o clima da conversa comporta o tom e baixa a intensidade se não comportar.
- **Ponte pro encontro**: se já é hora de chamar pra sair, com um convite leve e com saída fácil.
- **Respira**: uma frase curta pra baixar a ansiedade.

<img src="docs/tela-resultado.png" alt="Tela de resultado no celular" width="280">

É copiloto, não piloto automático: o texto é editável antes de copiar. A análise completa do vídeo de referência e das decisões de adaptação está em [`docs/analise-labia-de-cachorro.md`](docs/analise-labia-de-cachorro.md).

## Rodando

Precisa de Node 20+.

```bash
npm install

# Com a API do Claude (lê o seu print de verdade)
export ANTHROPIC_API_KEY=sk-ant-...
npm start

# Sem chave: modo demo, sempre devolve a mesma resposta de exemplo
npm run demo
```

Abre http://localhost:3000. No celular, use o IP da máquina na mesma rede (ex.: `http://192.168.0.10:3000`).

Variáveis opcionais:

| Variável | Padrão | Pra quê |
|---|---|---|
| `PORT` | `3000` | Porta do servidor |
| `LABIA_MODEL` | `claude-opus-5-5` | Modelo do Claude usado |
| `LABIA_DEMO` | — | `1` liga o modo demo (igual a `npm run demo`) |

## Como funciona

```
navegador ──(prints em base64 + objetivo + contexto)──▶ POST /api/sugerir
                                                           │
                                              Claude (visão + structured output)
                                                           │
navegador ◀──────────── JSON validado (zod) ───────────────┘
```

- `src/prompt.ts`: o prompt de sistema. É aqui que mora a "lábia tímida": imitar o estilo do usuário, três níveis de coragem, ler o clima com honestidade, não inventar fatos, respeitar um "não".
- `src/schema.ts`: o formato da resposta (zod), usado como structured output, então a API sempre devolve o JSON certo.
- `src/labia.ts`: monta o pedido (imagens + instrução) e chama `client.beta.messages.parse` com fallback automático caso o modelo recuse.
- `src/server.ts`: Express, serve o front e a rota `/api/sugerir`.
- `public/`: front sem framework, mobile-first, tema claro e escuro. Aceita print por arquivo, arrastar ou colar (Ctrl+V), até 4 prints.
- `exemplos/conversa-exemplo.png`: print fictício pra testar (botão "usa um de exemplo"). Gerado por `scripts/gerar-print-exemplo.mjs`.

## Testes

```bash
npm test          # testes (node:test), sem chamar a API
npm run typecheck
```

## Privacidade

Os prints são enviados pra API do Claude só pra gerar as sugestões. O servidor não grava nem loga as imagens. Como o print tem mensagens de outra pessoa, vale usar com bom senso.
