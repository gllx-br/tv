const COUNTRIES_API = "https://iptv-org.github.io/api/countries.json";
const BASE_COUNTRY_M3U = "https://iptv-org.github.io/iptv/countries/";
const INDEX_M3U = "https://iptv-org.github.io/iptv/index.m3u";

const modo = document.getElementById("modo");
const filtro = document.getElementById("filtro");
const busca = document.getElementById("busca");
const player = document.getElementById("player");
const area = document.getElementById("channels");

let canais = [];
let categorias = [];
let indexCache = null;

/* =======================
   INIT
======================= */

modo.onchange = alternarModo;
busca.onkeyup = filtrarBusca;

alternarModo();

/* =======================
   MODO SWITCH
======================= */

function alternarModo() {
  area.innerHTML = "";
  busca.value = "";
  canais = [];

  if (modo.value === "country") {
    carregarPaises();
  } else {
    carregarCategorias();
  }
}

/* =======================
   POR PAÍS
======================= */

function carregarPaises() {
  fetch(COUNTRIES_API)
    .then(r => r.json())
    .then(lista => {
      filtro.innerHTML = "";
      lista
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach(p => {
          const o = document.createElement("option");
          o.value = p.code.toLowerCase();
          o.textContent = `${p.code} – ${p.name}`;
          filtro.appendChild(o);
        });

      filtro.onchange = () => carregarPais(filtro.value);
      carregarPais(filtro.value);
    });
}

function carregarPais(code) {
  const url = `${BASE_COUNTRY_M3U}${code}.m3u`;
  area.innerHTML = "Carregando canais…";
  canais = [];

  fetch(url)
    .then(r => r.ok ? r.text() : "")
    .then(parseM3UPais);
}

function parseM3UPais(txt) {
  let atual = {};
  canais = [];

  txt.split("\n").forEach(l => {
    if (l.startsWith("#EXTINF")) {
      atual = {
        nome: l.split(",").pop().trim(),
        logo: (l.match(/tvg-logo="(.*?)"/) || [])[1]
      };
    }
    if (l.startsWith("http")) {
      canais.push({ ...atual, url: l });
    }
  });

  render(canais.slice(0, 300));
}

/* =======================
   POR CATEGORIA
======================= */

function carregarCategorias() {
  if (indexCache) {
    montarCategorias(indexCache);
    return;
  }

  fetch(INDEX_M3U)
    .then(r => r.text())
    .then(txt => {
      indexCache = txt;
      montarCategorias(txt);
    });
}

function montarCategorias(txt) {
  let grupos = new Set();

  txt.split("\n").forEach(l => {
    if (l.startsWith("#EXTINF")) {
      const g = (l.match(/group-title="(.*?)"/) || [])[1];
      if (g) g.split(";").forEach(x => grupos.add(x.trim()));
    }
  });

  filtro.innerHTML = "";
  [...grupos].sort().forEach(c => {
    const o = document.createElement("option");
    o.value = c;
    o.textContent = CATEGORY_PT[c] || c;
    filtro.appendChild(o);
  });

  filtro.onchange = () => carregarCategoria(filtro.value);
  carregarCategoria(filtro.value);
}

function carregarCategoria(cat) {
  canais = [];
  let atual = {};

  indexCache.split("\n").forEach(l => {
    if (l.startsWith("#EXTINF")) {
      const grupo = (l.match(/group-title="(.*?)"/) || ["",""])[1];
      if (grupo && grupo.includes(cat)) {
        atual = {
          nome: l.split(",").pop().trim(),
          logo: (l.match(/tvg-logo="(.*?)"/) || [])[1],
          ativo: true
        };
      } else {
        atual = { ativo: false };
      }
    }

    if (l.startsWith("http") && atual.ativo) {
      canais.push({ nome: atual.nome, logo: atual.logo, url: l });
    }
  });

  render(canais.slice(0, 300));
}

/* =======================
   UI
======================= */

function render(lista) {
  area.innerHTML = "";
  lista.forEach(c => {
    const d = document.createElement("div");
    d.className = "card";
    d.innerHTML = `
      <img loading="lazy" src="${c.logo || ''}" onerror="this.style.display='none'">
      <div>${c.nome}</div>
    `;
    d.onclick = () => player.src = c.url;
    area.appendChild(d);
  });
}

function filtrarBusca() {
  const t = busca.value.toLowerCase();
  render(
    canais.filter(c => c.nome.toLowerCase().includes(t)).slice(0, 300)
  );
}
const CATEGORY_PT = {
  "News": "Notícias",
  "Sports": "Esportes",
  "Kids": "Infantil",
  "Movies": "Filmes",
  "Entertainment": "Entretenimento",
  "Music": "Música",
  "Education": "Educação",
  "Religious": "Religioso",
  "General": "Geral",
  "Public": "TV Pública",
  "Lifestyle": "Estilo de Vida",
  "Culture": "Cultura",
  "Animation": "Desenhos",
  "Documentary": "Documentários",
  "Classic": "Clássicos",
  "Family": "Família",
  "Comedy": "Comédia",
  "Business": "Negócios",
  "Weather": "Clima",
  "Science": "Ciência",
  "Shop": "Vendas",
  "Outdoor": "Agro",
  "Legislative": "Política",
  "Cooking": "Culinária",
  "Interactive": "Interativo",
  "Shopping": "Compras",
  "Travel": "Viagem",
  "Undefined": "Variedades",
  "Auto": "Automóveis"
};
