let bancoSlides = [];

function buscarCertificado() {

  let id = prompt("Digite o ID do certificado:");

  if (id && id.trim() !== "") {
    window.location.href = "verifica_certificados.html?id=" + encodeURIComponent(id);
  }

}

function listarBiologia() {

  fetch("bd.json")
    .then(res => res.json())
    .then(dados => {
      bancoSlides = dados;

      carregarPorTag("introducao a biologia", "lista-bio-geral", "conteudo");
      carregarPorTag("origem da vida", "lista-origem-vida", "conteudo");
      carregarPorTag("citologia", "lista-citologia", "conteudo");
      carregarPorTag("embriologia", "lista-embriologia", "conteudo");
      carregarPorTag("sistematica", "lista-sistematica", "conteudo");
      carregarPorTag("microbiologia", "lista-microbiologia", "conteudo");
      carregarPorTag("parasitologia", "lista-parasitologia", "conteudo");
      carregarPorTag("zoologia", "lista-zoologia", "conteudo");
      carregarPorTag("botanica", "lista-botanica", "conteudo");
      carregarPorTag("fisiologia", "lista-fisiologia", "conteudo");
      carregarPorTag("genetica", "lista-genetica", "conteudo");
      carregarPorTag("evolucao", "lista-evolucao", "conteudo");
      carregarPorTag("ecologia", "lista-ecologia", "conteudo");
      carregarPorTag("biotecnologia", "biotec", "conteudo");
    });
}

function listarOutrasDisciplinas() {

  fetch("bd.json")
    .then(res => res.json())
    .then(dados => {
      bancoSlides = dados;

      carregarPorTag("geografia", "lista-geografia", "conteudo");
      carregarPorTag("fisica", "lista-fisica", "conteudo");
      carregarPorTag("informatica", "lista-informatica", "conteudo");
    });
}

function criarCard(imgNome, titulo, descricao, link, idconteiner) {
  const col = document.createElement("div");
  col.className = "col-md-4 col-sm-6 mt-3 mb-3 g-3 cartao";

  col.innerHTML = `
    <div class="card h-100" style="width: 18rem;">
      <img src="img/thumb/${imgNome}"
     class="card-img-top"
     alt=""
     loading="lazy">
      <div class="card-body d-flex flex-column">
        <h5 class="card-title">${titulo}</h5>
        <p class="card-text">${descricao}</p>
        <a target="_blank"
   rel="noopener noreferrer"
   href="${link}"
   class="btn btn-primary mt-auto">
    Acessar material
</a>
      </div>
    </div>
  `;

  document.getElementById(idconteiner).appendChild(col);
}

function carregarPorTag(tag, idContainer, tipo) {

  const container = document.getElementById(idContainer);
  container.innerHTML = "";

  const filtrados = bancoSlides.filter(slide =>
    slide.tags.includes(tag) &&
    slide.tipo === tipo
  );

  filtrados.forEach(slide => {
    criarCard(
      slide.img,
      slide.titulo,
      slide.descricao || "",
      slide.link,
      idContainer
    );
  });
}

function listarPorSerie(serie, idContainer) {

  const container = document.getElementById(idContainer);
  if (!container) return;

  container.innerHTML = "";

  const filtrados = bancoSlides.filter(slide => {

    const series = String(slide.serie).split("|");

    return (
      series.includes(String(serie)) &&
      slide.atual === true &&
      (slide.tipo === "conteudo" || slide.tipo === "questoes")
    );
  });

  filtrados.forEach(slide => {
    criarCard(
      slide.img,
      slide.titulo,
      slide.descricao || "",
      slide.link,
      idContainer
    );
  });
}

function listarConteudosAtuaisPorAno() {

  fetch("bd.json")
    .then(res => res.json())
    .then(dados => {
      bancoSlides = dados;

      listarPorSerie("1", "lista-1-ano", "conteudo");
      listarPorSerie("2", "lista-2-ano", "conteudo");
      listarPorSerie("3", "lista-3-ano", "conteudo");
    });
}

