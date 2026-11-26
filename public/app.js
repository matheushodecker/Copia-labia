// Lábia Tímida: front-end sem framework.

const MAX_PRINTS = 4;
const MAX_LADO = 2400; // px; prints maiores são reduzidos antes de enviar
const MAX_BYTES_SEM_REDUZIR = 3.5 * 1024 * 1024;

const NIVEIS = {
  casco: { selo: "🐢 No casco", risco: "risco quase zero" },
  passinho: { selo: "👣 Um passinho", risco: "risco baixo" },
  coragem: { selo: "🔥 Coragem", risco: "o que mais avança" },
};

const TEMPERATURAS = {
  gelado: { texto: "Gelado 🧊", pos: 8 },
  morno: { texto: "Morno 🌤️", pos: 36 },
  quente: { texto: "Quente ☀️", pos: 66 },
  pegando_fogo: { texto: "Pegando fogo 🔥", pos: 92 },
};

const MOMENTOS = {
  agora: "✅ Dá pra chamar agora",
  em_breve: "⏳ Ainda não, mas tá perto",
  ainda_nao: "🌱 Por enquanto, só conversa",
};

const TONS = {
  natural: { nome: "natural", dica: "Segue o clima da conversa, sem forçar." },
  entrelinhas: { nome: "flerte nas entrelinhas", dica: "O interesse fica no subtexto. Se não colar, dá pra dizer que era brincadeira." },
  flerte: { nome: "flerte", dica: "Deixa claro que você tá a fim, com leveza e sem pressão." },
  sincero: { nome: "sinceridade total", dica: "Fala o que você sente com palavras simples, sem jogo e sem cobrar resposta." },
};

const MENSAGENS_CARREGANDO = [
  "Lendo o clima da conversa…",
  "Reparando no seu jeito de escrever…",
  "Pensando em 3 níveis de coragem…",
  "Respira. Ninguém responde em 2 segundos mesmo.",
];

const $ = (id) => document.getElementById(id);

/** @type {{ dataUrl: string, nome: string }[]} */
let prints = [];

// ---------- Status (modo demo) ----------

fetch("/api/status")
  .then((r) => r.json())
  .then((s) => { $("banner-demo").hidden = !s.demo; })
  .catch(() => {});

// ---------- Prints ----------

$("arquivos").addEventListener("change", (e) => {
  adicionarArquivos(e.target.files);
  e.target.value = "";
});

const dropzone = $("dropzone");
["dragenter", "dragover"].forEach((ev) =>
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("arrastando"); }),
);
["dragleave", "drop"].forEach((ev) =>
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("arrastando"); }),
);
dropzone.addEventListener("drop", (e) => adicionarArquivos(e.dataTransfer.files));

document.addEventListener("paste", (e) => {
  const dt = e.clipboardData;
  const daLista = [...(dt?.files ?? [])];
  const dosItens = [...(dt?.items ?? [])]
    .filter((it) => it.kind === "file")
    .map((it) => it.getAsFile())
    .filter(Boolean);
  const arquivos = (daLista.length ? daLista : dosItens).filter((f) => f.type.startsWith("image/"));
  if (arquivos.length) {
    e.preventDefault();
    adicionarArquivos(arquivos);
  }
});

$("usar-exemplo").addEventListener("click", async () => {
  try {
    const resp = await fetch("/exemplos/conversa-exemplo.png");
    if (!resp.ok) throw new Error();
    const blob = await resp.blob();
    prints = [];
    await adicionarArquivos([new File([blob], "conversa-exemplo.png", { type: blob.type })]);
  } catch {
    mostrarErro("Não achei o print de exemplo.");
  }
});

async function adicionarArquivos(lista) {
  esconderErro();
  const imagens = [...lista].filter((f) => f.type.startsWith("image/"));
  if (!imagens.length) {
    mostrarErro("Isso não parece uma imagem. Manda o print da conversa.");
    return;
  }
  for (const arquivo of imagens) {
    if (prints.length >= MAX_PRINTS) {
      mostrarErro(`Dá pra mandar no máximo ${MAX_PRINTS} prints por vez.`);
      break;
    }
    try {
      prints.push({ dataUrl: await prepararImagem(arquivo), nome: arquivo.name });
    } catch {
      mostrarErro(`Não consegui abrir "${arquivo.name}".`);
    }
  }
  desenharMiniaturas();
}

/** Lê o arquivo e, se for grande demais, reduz pra JPEG sem perder a legibilidade do texto. */
async function prepararImagem(arquivo) {
  const original = await lerComoDataUrl(arquivo);
  const bitmap = await createImageBitmap(arquivo);
  const maiorLado = Math.max(bitmap.width, bitmap.height);
  const formatoOk = ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(arquivo.type);
  if (formatoOk && maiorLado <= MAX_LADO && arquivo.size <= MAX_BYTES_SEM_REDUZIR) {
    bitmap.close();
    return original;
  }
  const escala = Math.min(1, MAX_LADO / maiorLado);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.9);
}

function lerComoDataUrl(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(leitor.result);
    leitor.onerror = () => reject(leitor.error);
    leitor.readAsDataURL(arquivo);
  });
}

function desenharMiniaturas() {
  const ul = $("miniaturas");
  ul.replaceChildren(
    ...prints.map((p, i) => {
      const li = el("li");
      const img = el("img", { src: p.dataUrl, alt: `Print ${i + 1}` });
      const ordem = el("span", { className: "ordem", textContent: String(i + 1) });
      const remover = el("button", {
        type: "button",
        className: "remover",
        textContent: "×",
        ariaLabel: `Remover print ${i + 1}`,
      });
      remover.addEventListener("click", () => {
        prints.splice(i, 1);
        desenharMiniaturas();
      });
      li.append(img, ordem, remover);
      return li;
    }),
  );
}

document.querySelectorAll('input[name="tom"]').forEach((radio) =>
  radio.addEventListener("change", () => {
    $("dica-tom").textContent = (TONS[radio.value] ?? TONS.natural).dica;
  }),
);

// ---------- Envio ----------

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  esconderErro();

  const conversaTexto = $("conversa-texto").value;
  if (!prints.length && !conversaTexto.trim()) {
    mostrarErro("Manda pelo menos um print (ou cola o texto da conversa).");
    return;
  }

  const dadosForm = new FormData($("form"));
  const pedido = {
    imagens: prints.map((p) => p.dataUrl),
    conversaTexto,
    objetivo: dadosForm.get("objetivo") ?? "nao_sei",
    tom: dadosForm.get("tom") ?? "natural",
    contexto: $("contexto").value,
  };

  const pararCarregando = mostrarCarregando();
  try {
    const resp = await fetch("/api/sugerir", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pedido),
    });
    const dados = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(dados.erro ?? "Deu ruim. Tenta de novo.");
    mostrarResultado(dados.leitura, pedido.tom);
  } catch (erro) {
    mostrarErro(erro instanceof TypeError ? "Sem conexão com o servidor." : erro.message);
  } finally {
    pararCarregando();
  }
});

$("de-novo").addEventListener("click", () => {
  prints = [];
  desenharMiniaturas();
  $("conversa-texto").value = "";
  $("resultado").hidden = true;
  $("form").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function mostrarCarregando() {
  $("enviar").disabled = true;
  $("resultado").hidden = true;
  $("carregando").hidden = false;
  let i = 0;
  $("carregando-msg").textContent = MENSAGENS_CARREGANDO[0];
  const timer = setInterval(() => {
    i = (i + 1) % MENSAGENS_CARREGANDO.length;
    $("carregando-msg").textContent = MENSAGENS_CARREGANDO[i];
  }, 2200);
  return () => {
    clearInterval(timer);
    $("carregando").hidden = true;
    $("enviar").disabled = false;
  };
}

// ---------- Resultado ----------

function mostrarResultado(leitura, tom) {
  const alerta = leitura.alerta?.trim();
  $("alerta").hidden = !alerta && leitura.entendi_o_print;
  $("alerta").textContent = alerta || (!leitura.entendi_o_print ? "Não consegui ler bem a conversa nesse print." : "");

  const temp = TEMPERATURAS[leitura.clima.temperatura] ?? TEMPERATURAS.morno;
  $("clima-temperatura").textContent = temp.texto;
  $("clima-resumo").textContent = leitura.clima.resumo;
  $("clima-sinais").replaceChildren(...leitura.clima.sinais.map((s) => el("li", { textContent: s })));
  const marcador = $("termometro-marcador");
  marcador.style.left = "0%";
  requestAnimationFrame(() => requestAnimationFrame(() => { marcador.style.left = `${temp.pos}%`; }));

  $("seu-jeito").replaceChildren(el("strong", { textContent: "Seu jeito: " }), document.createTextNode(leitura.seu_jeito));

  const t = TONS[tom] ? tom : "natural";
  $("tom-linha").hidden = t === "natural";
  $("tom-pill").textContent = `tom: ${TONS[t].nome}`;
  $("sobre-tom").textContent = leitura.sobre_o_tom ?? "";
  $("sobre-tom").hidden = !leitura.sobre_o_tom;

  $("respostas").replaceChildren(...leitura.respostas.map(cartaoResposta));

  const ponte = leitura.ponte_pro_encontro;
  $("ponte-momento").textContent = MOMENTOS[ponte.momento] ?? "";
  $("ponte-dica").textContent = ponte.dica;
  const temConvite = Boolean(ponte.convite?.trim());
  $("ponte-convite-bloco").hidden = !temConvite;
  $("ponte-convite").value = ponte.convite ?? "";

  $("respira").textContent = leitura.respira;

  $("form").hidden = true;
  $("resultado").hidden = false;
  document.querySelectorAll("#resultado .texto-editavel").forEach(ajustarAltura);
  $("resultado").scrollIntoView({ behavior: "smooth", block: "start" });
}

function cartaoResposta(r, i) {
  const nivel = NIVEIS[r.nivel] ?? NIVEIS.casco;
  const id = `resposta-${i}`;
  const cartao = el("article", { className: `resposta ${r.nivel}` });
  const topo = el("div", { className: "resposta-topo" });
  topo.append(
    el("span", { className: "selo", textContent: nivel.selo }),
    el("span", { className: "risco", textContent: nivel.risco }),
  );
  const texto = el("textarea", { id, className: "texto-editavel", rows: 2, value: r.texto });
  texto.setAttribute("aria-label", `Sugestão: ${nivel.selo}`);
  const porque = el("p", { className: "porque" });
  porque.append(el("strong", { textContent: "Por quê: " }), document.createTextNode(r.por_que));
  const copiar = el("button", { type: "button", className: "copiar", textContent: "Copiar" });
  copiar.dataset.copiar = id;
  cartao.append(topo, texto, porque, copiar);
  return cartao;
}

// Textareas crescem conforme o texto (o usuário pode editar antes de copiar).
document.addEventListener("input", (e) => {
  if (e.target.classList?.contains("texto-editavel")) ajustarAltura(e.target);
});

function ajustarAltura(textarea) {
  textarea.style.height = "auto";
  textarea.style.height = `${textarea.scrollHeight + 2}px`;
}

document.addEventListener("click", async (e) => {
  const botao = e.target.closest?.("[data-copiar]");
  if (!botao) return;
  const campo = $(botao.dataset.copiar);
  await copiarTexto(campo);
  botao.textContent = "Copiado ✓";
  botao.classList.add("copiado");
  setTimeout(() => {
    botao.textContent = "Copiar";
    botao.classList.remove("copiado");
  }, 1800);
});

async function copiarTexto(campo) {
  try {
    await navigator.clipboard.writeText(campo.value);
  } catch {
    campo.select();
    document.execCommand("copy");
  }
}

// ---------- Utilitários ----------

function el(tag, props = {}) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "ariaLabel") node.setAttribute("aria-label", v);
    else node[k] = v;
  }
  return node;
}

function mostrarErro(msg) {
  $("erro").textContent = msg;
  $("erro").hidden = false;
}

function esconderErro() {
  $("erro").hidden = true;
}
