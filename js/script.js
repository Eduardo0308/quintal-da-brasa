/* ============================================================
   QUINTAL DA BRASA · interações
   0. DADOS do bar (horários, agenda, contato): mude aqui e o site todo atualiza
   1. Menu do celular
   2. Monta a agenda e a tabela de horário
   3. "Aberto agora" e show de hoje
   4. Botão flutuante de WhatsApp (aparece depois do topo)
   5. Mapa que carrega só quando a pessoa pede
   6. Formulário de reserva (máscara, validação e envio pelo Formspree)
   7. Dados estruturados para o Google
   8. Ano atual no rodapé
   9. Movimento ao rolar (revelações, foto da abertura, manifesto)
  10. Faixa rolando e abas do cardápio
   ============================================================ */

/* As chaves { } criam um "bloco": as variáveis daqui não se misturam
   com as de outros scripts que a página venha a ter. */
{
  /* ---------- 0. DADOS DO BAR ----------
     Este é o ÚNICO lugar com horários e agenda. A tabela de horário,
     a agenda, o "Aberto agora" e os dados para o Google saem daqui. */
  const BAR = {
    nome: "Quintal da Brasa",
    whatsapp: "5511900000000", // 55 + DDD + número, só dígitos (exemplo)
    telefone: "+55 11 90000-0000",
    endereco: { rua: "Rua das Brasas, 123", bairro: "Centro", cidade: "Osasco", estado: "SP" },
    site: "https://www.quintaldabrasa.com.br/",
  };

  // Horários por dia da semana: 0 = domingo, 1 = segunda ... 6 = sábado.
  // [abre, fecha] em horas. Depois da meia-noite, passe de 24 (26 = 2h da manhã). null = fechado.
  const HORARIOS = {
    0: [12, 22],
    1: null,
    2: [17, 24],
    3: [17, 24],
    4: [17, 24],
    5: [17, 26],
    6: [12, 26],
  };

  // Agenda da semana. "dia" segue a mesma numeração dos horários.
  const AGENDA = [
    { dia: 2, hora: "17h", atracao: "Happy hour", detalhe: "Chopp em dobro até 20h" },
    { dia: 3, hora: "17h", atracao: "Happy hour", detalhe: "Chopp em dobro até 20h" },
    { dia: 4, hora: "20h", atracao: "Samba do Quintal", detalhe: "Roda de samba" },
    { dia: 5, hora: "21h", atracao: "Grupo Fim de Tarde", detalhe: "Pagode" },
    { dia: 6, hora: "21h", atracao: "Dupla Brasa e Lenha", detalhe: "Sertanejo raiz" },
    { dia: 0, hora: "14h", atracao: "Voz e violão", detalhe: "MPB acústico no almoço" },
  ];

  const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

  // Transforma 26 em "2h", 24 em "0h", 22.5 em "22h30"
  function formatarHora(h) {
    const hora = Math.floor(h) % 24;
    const minutos = Math.round((h % 1) * 60);
    return minutos ? `${hora}h${String(minutos).padStart(2, "0")}` : `${hora}h`;
  }

  /* ---------- 1. MENU DO CELULAR ---------- */
  const botaoMenu = document.querySelector(".menu-botao");
  const menu = document.querySelector("#menu");

  function fecharMenu() {
    menu.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
  }

  botaoMenu.addEventListener("click", () => {
    const vaiAbrir = !menu.classList.contains("aberto");
    menu.classList.toggle("aberto", vaiAbrir);
    // aria-expanded avisa leitores de tela se o menu está aberto
    botaoMenu.setAttribute("aria-expanded", String(vaiAbrir));
  });

  // Fecha o menu ao tocar em um link, ou com a tecla Esc
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", fecharMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharMenu();
  });

  /* ---------- 2. AGENDA E TABELA DE HORÁRIO ---------- */
  const hojeNum = new Date().getDay();

  // map() transforma cada item da lista em um pedaço de HTML; join("") junta tudo
  // Cada show vira um "cartaz de lambe-lambe" no muro
  document.querySelector("#programacao").innerHTML = AGENDA.map((s) => `
    <li class="cartaz${s.dia === hojeNum ? " cartaz--hoje" : ""}">
      <span class="cartaz__dia">${DIAS_LONGOS[s.dia][0].toUpperCase() + DIAS_LONGOS[s.dia].slice(1)}</span>
      <span class="cartaz__hora">${s.hora}</span>
      <span class="cartaz__atracao">${s.atracao}</span>
      <span class="cartaz__detalhe">${s.detalhe}</span>
    </li>`).join("");

  // Junta dias seguidos com o mesmo horário: "Terça a quinta · 17h às 0h"
  const ordemSemana = [1, 2, 3, 4, 5, 6, 0]; // começa na segunda
  const grupos = [];
  ordemSemana.forEach((d) => {
    const h = HORARIOS[d];
    const texto = h ? `${formatarHora(h[0])} às ${formatarHora(h[1])}` : "Fechado";
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.texto === texto) ultimo.fim = d;
    else grupos.push({ inicio: d, fim: d, texto });
  });

  const nomeDia = (d) => DIAS_LONGOS[d][0].toUpperCase() + DIAS_LONGOS[d].slice(1);
  document.querySelector("#tabela-horario").innerHTML = grupos.map((g) => `
    <tr>
      <th scope="row">${g.inicio === g.fim ? nomeDia(g.inicio) : `${nomeDia(g.inicio)} a ${DIAS_LONGOS[g.fim]}`}</th>
      <td>${g.texto}</td>
    </tr>`).join("");

  /* ---------- 3. ABERTO AGORA? ---------- */
  function atualizarStatus() {
    const agora = new Date();
    const dia = agora.getDay();
    const hora = agora.getHours() + agora.getMinutes() / 60;
    const hoje = HORARIOS[dia];
    const deOntem = HORARIOS[(dia + 6) % 7];

    let texto;
    let aberto = false;

    if (deOntem && deOntem[1] > 24 && hora < deOntem[1] - 24) {
      // Ainda é a noite de ontem (ex.: sábado 1h da manhã, aberto desde sexta)
      aberto = true;
      texto = `Aberto agora, fecha às ${formatarHora(deOntem[1])}`;
    } else if (hoje && hora >= hoje[0] && hora < hoje[1]) {
      aberto = true;
      texto = `Aberto agora, fecha às ${formatarHora(hoje[1])}`;
    } else if (hoje && hora < hoje[0]) {
      texto = `Fechado, abre hoje às ${formatarHora(hoje[0])}`;
    } else {
      // Procura o próximo dia que abre
      let proximo = (dia + 1) % 7;
      while (!HORARIOS[proximo]) proximo = (proximo + 1) % 7;
      const quando = proximo === (dia + 1) % 7 ? "amanhã" : DIAS_LONGOS[proximo];
      texto = `Fechado, abre ${quando} às ${formatarHora(HORARIOS[proximo][0])}`;
    }

    const show = AGENDA.find((s) => s.dia === dia);
    document.querySelector("#status-texto").textContent = texto;
    document.querySelector(".hoje").classList.toggle("aberto", aberto);
    document.querySelector("#rotulo-show").textContent = show ? "Hoje no palco:" : "Hoje:";
    document.querySelector("#show-hoje").textContent = show ? `${show.atracao}, ${show.hora}` : "sem show, só o quintal";
  }

  atualizarStatus();
  setInterval(atualizarStatus, 60 * 1000); // atualiza a cada minuto

  /* ---------- 4. WHATSAPP FLUTUANTE ----------
     IntersectionObserver "observa" um elemento e avisa quando ele entra ou sai da tela.
     Enquanto o topo (que já tem botão de WhatsApp) está visível, o flutuante fica escondido. */
  const flutuante = document.querySelector("#whats-flutuante");
  const observadorTopo = new IntersectionObserver(([entrada]) => {
    flutuante.classList.toggle("visivel", !entrada.isIntersecting);
  });
  observadorTopo.observe(document.querySelector(".abertura")); // enquanto qualquer parte do topo aparece, fica escondido

  /* ---------- 5. MAPA SOB DEMANDA ---------- */
  const mapa = document.querySelector("#mapa");
  mapa.querySelector("button").addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = mapa.dataset.src;
    iframe.title = "Mapa com a localização do Quintal da Brasa";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    mapa.replaceChildren(iframe); // troca o botão pelo mapa
  });

  /* ---------- 6. FORMULÁRIO DE RESERVA ---------- */
  const form = document.querySelector("#form-reserva");
  const botaoEnviar = document.querySelector("#botao-enviar");
  const erroEnvio = document.querySelector("#erro-envio");

  // Data de hoje no formato AAAA-MM-DD (o mesmo do campo de data)
  const hojeISO = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.data.min = hojeISO;

  // Máscara do WhatsApp: enquanto a pessoa digita, vira (11) 91234-5678
  form.whats.addEventListener("input", () => {
    const d = form.whats.value.replace(/\D/g, "").slice(0, 11);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    form.whats.value = v;
  });

  // Mostra (ou limpa) a mensagem de erro de um campo
  function marcarErro(id, mensagem) {
    const input = form.querySelector(`#${id}`);
    input.closest(".campo").classList.toggle("invalido", Boolean(mensagem));
    input.setAttribute("aria-invalid", mensagem ? "true" : "false");
    form.querySelector(`#erro-${id}`).textContent = mensagem;
  }

  // Confere a data: não pode ser no passado nem num dia em que o bar fecha
  function erroDaData(data) {
    if (!data) return "Escolha o dia da reserva.";
    if (data < hojeISO) return "Escolha uma data a partir de hoje.";
    // "T12:00" evita que o fuso horário mude o dia
    const diaSemana = new Date(`${data}T12:00`).getDay();
    if (!HORARIOS[diaSemana]) return `Às ${DIAS_LONGOS[diaSemana]}s o quintal fica fechado. Escolha outro dia.`;
    return "";
  }

  // Regras de cada campo. Devolve true se estiver tudo certo.
  function validar() {
    const digitos = form.whats.value.replace(/\D/g, "");
    const erros = {
      nome: form.nome.value.trim().length < 2 ? "Digite seu nome." : "",
      whats: digitos.length < 10 ? "Digite o WhatsApp com DDD, ex.: (11) 91234-5678." : "",
      data: erroDaData(form.data.value),
    };
    Object.entries(erros).forEach(([id, msg]) => marcarErro(id, msg));
    return Object.values(erros).every((msg) => msg === "");
  }

  // Ao mudar um campo que já tinha erro, valida de novo (o erro some quando corrigido)
  form.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => {
      if (input.closest(".campo")?.classList.contains("invalido")) validar();
    });
  });

  // Estado de "enviando": botão travado e com texto diferente
  function carregando(sim) {
    botaoEnviar.disabled = sim;
    botaoEnviar.textContent = sim ? "Enviando..." : "Enviar pedido de reserva";
  }

  // async/await: deixa o código "esperar" a resposta da internet sem travar a página
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); // impede o recarregamento da página
    erroEnvio.textContent = "";

    if (!validar()) {
      form.querySelector(".invalido input").focus(); // leva o cursor ao primeiro erro
      return;
    }

    const [, mes, dia] = form.data.value.split("-"); // AAAA-MM-DD vira DD/MM
    const obs = form.obs.value.trim();
    const mensagem =
      `Olá! Quero reservar uma mesa.\nNome: ${form.nome.value.trim()}\n` +
      `Dia: ${dia}/${mes}\nPessoas: ${form.pessoas.value}` + (obs ? `\nObs.: ${obs}` : "");
    const linkWhats = `https://wa.me/${BAR.whatsapp}?text=${encodeURIComponent(mensagem)}`;

    carregando(true);
    try {
      if (form.action.includes("SEU_ID")) {
        // Modo demonstração: ainda não tem Formspree configurado, então só simula o envio
        await new Promise((r) => setTimeout(r, 700));
      } else {
        const resposta = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (!resposta.ok) throw new Error("Formspree respondeu com erro");
      }

      document.querySelector("#sucesso-texto").textContent =
        `Mesa para ${form.pessoas.value} no dia ${dia}/${mes}. A gente confirma pelo WhatsApp em breve.`;
      document.querySelector("#sucesso-link").href = linkWhats;
      document.querySelector("#sucesso").hidden = false;
      form.reset();
    } catch {
      // Se a internet falhar, a pessoa não perde a reserva: oferece o WhatsApp
      erroEnvio.innerHTML = `Não deu para enviar agora. <a class="link" href="${linkWhats}" target="_blank" rel="noopener">Mande pelo WhatsApp</a>.`;
    } finally {
      carregando(false); // roda sempre, dando certo ou errado
    }
  });

  /* ---------- 7. DADOS ESTRUTURADOS (para o Google) ----------
     Um "cartão de visitas" em formato JSON que o Google lê para mostrar
     horário, endereço e telefone direto na busca. Montado a partir dos DADOS acima. */
  const nomesSchema = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const doisDigitos = (h) => `${String(Math.floor(h) % 24).padStart(2, "0")}:00`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "BarOrPub",
    name: BAR.nome,
    url: BAR.site,
    telephone: BAR.telefone,
    servesCuisine: "Churrasco",
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: BAR.endereco.rua,
      addressLocality: BAR.endereco.cidade,
      addressRegion: BAR.endereco.estado,
      addressCountry: "BR",
    },
    openingHoursSpecification: Object.entries(HORARIOS)
      .filter(([, h]) => h)
      .map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: nomesSchema[d], opens: doisDigitos(h[0]), closes: doisDigitos(h[1]) })),
  };
  const tagSchema = document.createElement("script");
  tagSchema.type = "application/ld+json";
  tagSchema.textContent = JSON.stringify(schema);
  document.head.appendChild(tagSchema);

  /* ---------- 8. ANO NO RODAPÉ ---------- */
  document.querySelector("#ano").textContent = new Date().getFullYear();

  /* ---------- 9. MOVIMENTO AO ROLAR ----------
     Regras para o site NÃO "quebrar" ao rolar:
       - só anima se o navegador suportar e a pessoa não pediu menos movimento;
       - cada parte anima UMA vez e fica visível para sempre;
       - rolagem muito rápida ou link do menu: tudo o que ficou para trás aparece na hora;
       - foto só abre a "cortina" depois de baixar;
       - ao rolar, o JS só muda números (variáveis CSS e opacidade), nunca o layout. */
  const poucoMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if ("IntersectionObserver" in window && !poucoMovimento) {
    // Grupos em cascata: cada item recebe sua posição na fila (--i)
    [".fogo__passos > li", ".destaques > div", "#programacao > li", ".depoimentos > li", ".varal figure"].forEach((seletor) => {
      document.querySelectorAll(seletor).forEach((el, i) => {
        if (!el.hasAttribute("data-revelar")) el.setAttribute("data-revelar", "");
        el.style.setProperty("--i", i % 6);
      });
    });

    const pendentes = new Set(document.querySelectorAll("[data-revelar]"));
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => { if (e.isIntersecting) revelar(e.target); });
    }, { rootMargin: "0px 0px 5% 0px" }); // revela um pouquinho antes de entrar na tela

    function revelar(el) {
      pendentes.delete(el);
      observador.unobserve(el);
      if (el.tagName === "IMG" && !el.complete) {
        el.loading = "eager";
        const mostrar = () => el.classList.add("visto");
        el.addEventListener("load", mostrar, { once: true });
        el.addEventListener("error", mostrar, { once: true });
      } else {
        el.classList.add("visto");
      }
    }

    // Fotos começam a baixar bem antes de chegar na tela
    const preCarregar = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => { if (e.isIntersecting) { e.target.loading = "eager"; preCarregar.unobserve(e.target); } });
    }, { rootMargin: "0px 0px 150% 0px" });
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => preCarregar.observe(img));

    // Liga as animações só agora, com tudo preparado (evita "piscar")
    document.documentElement.classList.add("anima");
    pendentes.forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) { el.classList.add("visto"); pendentes.delete(el); }
      else observador.observe(el);
    });

    // Rolagem muito rápida: aoRolar() revela tudo o que já passou do fim da tela

    /* Foto da abertura: aproxima e escurece conforme a pessoa desce pela trilha.
       O manifesto "acende" palavra por palavra no ritmo da rolagem. */
    const trilho = document.querySelector(".cena-trilho");
    const manifesto = document.querySelector("#manifesto");
    // Quebra o manifesto em palavras (mantendo os destaques <em>)
    manifesto.querySelectorAll("em").forEach((em) => em.replaceWith(...em.textContent.split(/(\s+)/).map((t) => {
      if (!t.trim()) return document.createTextNode(t);
      const e = document.createElement("em"); e.textContent = t; return e;
    })));
    [...manifesto.childNodes].forEach((no) => {
      if (no.nodeType === 3) {
        const frag = document.createDocumentFragment();
        no.textContent.split(/(\s+)/).forEach((t) => {
          if (!t.trim()) { frag.append(t); return; }
          const sp = document.createElement("span"); sp.textContent = t; frag.append(sp);
        });
        no.replaceWith(frag);
      }
    });
    const palavras = [...manifesto.children];
    palavras.forEach((p) => p.classList.add("pedaco"));

    const foto = document.querySelector(".cena__foto");
    const escuro = document.querySelector(".cena__escuro");
    let ultimoP = -1, ultimoPm = -1;
    let agendado = false;
    function aoRolar() {
      agendado = false;
      const vh = innerHeight;
      // 1) PRIMEIRO só lê as medidas (ler e escrever misturado obriga o navegador a recalcular a página)
      const r = trilho.getBoundingClientRect();
      const m = manifesto.getBoundingClientRect();
      const paraRevelar = pendentes.size ? [...pendentes].filter((el) => el.getBoundingClientRect().top < vh) : [];

      // 2) DEPOIS escreve. Só transform e opacity, direto no elemento (sem variável herdada)
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      if (Math.abs(p - ultimoP) > 0.001) {
        ultimoP = p;
        foto.style.transform = `scale(${(1.04 + p * 0.12).toFixed(4)})`;
        escuro.style.opacity = (p * 0.75).toFixed(3);
      }
      // manifesto: só trabalha enquanto está perto da tela
      if (m.bottom > -100 && m.top < vh + 100) {
        const pm = Math.min(1, Math.max(0, (vh * .85 - m.top) / (vh * .5 + m.height * .5)));
        if (Math.abs(pm - ultimoPm) > 0.002) {
          ultimoPm = pm;
          const N = palavras.length;
          palavras.forEach((w, i) => {
            const t = Math.min(1, Math.max(0, (pm - i / N + .08) / .12));
            w.style.opacity = (0.18 + 0.82 * t).toFixed(2);
          });
        }
      }
      paraRevelar.forEach(revelar);
    }
    addEventListener("scroll", () => { if (!agendado) { agendado = true; requestAnimationFrame(aoRolar); } }, { passive: true });
    addEventListener("resize", aoRolar);
    aoRolar();
  }

  /* ---------- 10. FAIXA ROLANDO E ABAS DO CARDÁPIO ---------- */
  // Faixa: monta o texto a partir da AGENDA e repete 2 vezes (a animação anda metade e recomeça sem "pulo")
  const fita = document.querySelector("#fita");
  const frases = ["Chopp em dobro de terça a sexta, 17h às 20h"].concat(
    AGENDA.filter((s) => s.atracao !== "Happy hour").map((s) => `${DIAS_LONGOS[s.dia]} ${s.hora} · ${s.atracao}`)
  );
  const umaVolta = frases.map((f) => `<span>${f}</span>`).join("");
  fita.innerHTML = umaVolta + umaVolta.replaceAll("<span>", '<span aria-hidden="true">');
  if (!poucoMovimento) fita.classList.add("rolando");

  // Abas do cardápio (teclado: setas esquerda/direita, Home e End)
  const abas = [...document.querySelectorAll('.abas [role="tab"]')];
  function escolherAba(aba, focar) {
    abas.forEach((a) => {
      const ativa = a === aba;
      a.setAttribute("aria-selected", String(ativa));
      a.tabIndex = ativa ? 0 : -1;
      const painel = document.getElementById(a.getAttribute("aria-controls"));
      painel.hidden = !ativa;
      if (ativa) { painel.classList.remove("trocando"); void painel.offsetWidth; painel.classList.add("trocando"); }
    });
    if (focar) aba.focus();
    aba.scrollIntoView({ block: "nearest", inline: "nearest", behavior: poucoMovimento ? "auto" : "smooth" });
  }
  abas.forEach((aba, i) => {
    aba.addEventListener("click", () => escolherAba(aba));
    aba.addEventListener("keydown", (e) => {
      const ir = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
      if (ir === undefined) return;
      e.preventDefault();
      escolherAba(abas[(ir + abas.length) % abas.length], true);
    });
  });
  // Começa mostrando só a primeira (sem JS, todas ficam visíveis)
  abas.forEach((a) => { document.getElementById(a.getAttribute("aria-controls")).hidden = a !== abas[0]; });
}
