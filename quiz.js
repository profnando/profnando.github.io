
(() => {

    const TOTAL_QUESTOES = 10;

    let banco = [];
    let questoes = [];
    let modalidade = "geral";
    let indice = 0;
    let pontos = 0;
    let respondida = false;
    let carregando = false;

    const modalQuiz = document.getElementById("quizModal");

    const modalResultado = document.getElementById(
        "quizResultadoModal"
    );

    const conteudo = document.getElementById("quiz-conteudo");


    /* =================================
       PROTEGER TEXTOS DO JSON
    ================================= */

    function escapar(texto) {

        const elemento = document.createElement("div");

        elemento.textContent = String(texto ?? "");

        return elemento.innerHTML;

    }


    /* =================================
       EMBARALHAR
    ================================= */

    function embaralhar(lista) {

        const copia = [...lista];

        for (let i = copia.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [copia[i], copia[j]] = [copia[j], copia[i]];

        }

        return copia;

    }


    /* =================================
       CARREGAR QUESTÕES
    ================================= */

    async function carregarBanco() {

        if (banco.length > 0) return;

        const resposta = await fetch("quiz.json");

        if (!resposta.ok) {

            throw new Error("Erro ao carregar quiz.json");

        }

        const dados = await resposta.json();

        if (!Array.isArray(dados)) {

            throw new Error("Formato inválido do banco");

        }

        banco = dados.filter(q =>

            q &&
            typeof q.pergunta === "string" &&
            Array.isArray(q.alternativas) &&
            [4, 5].includes(q.alternativas.length) &&
            q.alternativas.every(a => typeof a === "string") &&
            Number.isInteger(q.correta) &&
            q.correta >= 0 &&
            q.correta < q.alternativas.length &&
            typeof q.explicacao === "string"

        );

    }


    /* =================================
       TELA INICIAL
    ================================= */

    function mostrarInicio() {

        modalidade = "geral";

        conteudo.innerHTML = `

            <div class="quiz-apresentacao">

                <i class="bi bi-lightbulb"></i>

                <h3>Desafio de Biologia</h3>

                <p>
                    Teste seus conhecimentos em
                    10 questões de Biologia!
                </p>

            </div>

            <p><strong>Escolha sua modalidade:</strong></p>

            <button class="quiz-modalidade selecionada"
                data-modo="geral">

                <strong>Biologia geral</strong>
                <small>Questões de todas as áreas</small>

            </button>

            <button class="quiz-modalidade"
                data-modo="1">

                <strong>1º ano</strong>
                <small>Conteúdos da primeira série</small>

            </button>

            <button class="quiz-modalidade"
                data-modo="2">

                <strong>2º ano</strong>
                <small>Conteúdos da segunda série</small>

            </button>

            <button class="quiz-modalidade"
                data-modo="3">

                <strong>3º ano</strong>
                <small>Conteúdos da terceira série</small>

            </button>

            <div id="quiz-aviso"></div>

            <button class="quiz-btn-principal"
                id="quiz-iniciar">

                Iniciar desafio
                <i class="bi bi-arrow-right"></i>

            </button>

        `;

        conteudo.querySelectorAll(".quiz-modalidade")
            .forEach(botao => {

                botao.addEventListener("click", () => {

                    modalidade = botao.dataset.modo;

                    conteudo.querySelectorAll(".quiz-modalidade")
                        .forEach(b => {

                            b.classList.remove("selecionada");

                        });

                    botao.classList.add("selecionada");

                });

            });

        document.getElementById("quiz-iniciar")
            .addEventListener("click", iniciarQuiz);

    }


    /* =================================
       INICIAR QUIZ
    ================================= */

    async function iniciarQuiz() {

        if (carregando) return;

        carregando = true;

        const botao = document.getElementById("quiz-iniciar");

        const aviso = document.getElementById("quiz-aviso");

        const modoEscolhido = modalidade;

        botao.disabled = true;

        botao.textContent = "Carregando questões...";

        conteudo.querySelectorAll(".quiz-modalidade")
            .forEach(b => b.disabled = true);

        try {

            await carregarBanco();

            if (!botao.isConnected) return;

            let disponiveis = banco.filter(q =>

                modoEscolhido === "geral" ||

                String(q.serie)
                    .split("|")
                    .map(s => s.trim())
                    .includes(modoEscolhido)

            );

            // Evitar questões repetidas por ID

            disponiveis = [...new Map(

                disponiveis.map(q => [
                    q.id ?? q.pergunta,
                    q
                ])

            ).values()];

            if (disponiveis.length < TOTAL_QUESTOES) {

                aviso.innerHTML = `

                    <div class="quiz-feedback erro">

                        Esta modalidade ainda não possui
                        10 questões disponíveis.

                    </div>

                `;

                return;

            }

            questoes = embaralhar(disponiveis)
                .slice(0, TOTAL_QUESTOES)
                .map(q => ({

                    ...q,

                    opcoes: embaralhar(

                        q.alternativas.map((texto, i) => ({

                            texto,

                            correta: i === q.correta

                        }))

                    )

                }));

            indice = 0;
            pontos = 0;

            mostrarQuestao();

        } catch (erro) {

            console.error(erro);

            aviso.textContent =
                "Não foi possível carregar as questões.";

        } finally {

            carregando = false;

            if (botao.isConnected) {

                botao.disabled = false;

                botao.textContent = "Iniciar desafio";

                conteudo.querySelectorAll(".quiz-modalidade")
                    .forEach(b => b.disabled = false);

            }

        }

    }


    /* =================================
       MOSTRAR QUESTÃO
    ================================= */

    function mostrarQuestao() {

        respondida = false;

        const q = questoes[indice];

        const progresso = (indice / TOTAL_QUESTOES) * 100;

        conteudo.innerHTML = `

            <div class="quiz-progresso-texto">

                <span>
                    Questão ${indice + 1} de ${TOTAL_QUESTOES}
                </span>

                <span>${progresso}% concluído</span>

            </div>

            <div class="quiz-progresso">

                <div class="quiz-progresso-barra"
                    style="width: ${progresso}%">
                </div>

            </div>

            <span class="quiz-tema">
                ${escapar(q.tema || "Biologia")}
            </span>

            <div class="quiz-pergunta">
                ${escapar(q.pergunta)}
            </div>

            <div id="quiz-alternativas">

                ${q.opcoes.map((opcao, i) => `

                    <button class="quiz-alternativa"
                        data-indice="${i}">

                        <span class="quiz-letra">
                            ${String.fromCharCode(65 + i)}
                        </span>

                        <span>${escapar(opcao.texto)}</span>

                    </button>

                `).join("")}

            </div>

            <div id="quiz-feedback" aria-live="polite"></div>

            <button class="quiz-btn-principal"
                id="quiz-proxima"
                hidden>

                ${indice === TOTAL_QUESTOES - 1
                    ? "Ver resultado"
                    : "Próxima questão"}

                <i class="bi bi-arrow-right"></i>

            </button>

        `;

        conteudo.querySelectorAll(".quiz-alternativa")
            .forEach(botao => {

                botao.addEventListener("click", () => {

                    responder(Number(botao.dataset.indice));

                });

            });

        document.getElementById("quiz-proxima")
            .addEventListener("click", proximaQuestao);

        conteudo.scrollTop = 0;

    }


    /* =================================
       CORRIGIR RESPOSTA
    ================================= */

    function responder(escolha) {

        if (respondida) return;

        respondida = true;

        const q = questoes[indice];

        const acertou = q.opcoes[escolha].correta;

        if (acertou) pontos++;

        const botoes = conteudo.querySelectorAll(
            ".quiz-alternativa"
        );

        botoes.forEach((botao, i) => {

            botao.disabled = true;

            if (q.opcoes[i].correta) {

                botao.classList.add("correta");

                botao.insertAdjacentHTML(
                    "beforeend",
                    '<i class="bi bi-check-circle ms-auto"></i>'
                );

            } else if (i === escolha) {

                botao.classList.add("incorreta");

                botao.insertAdjacentHTML(
                    "beforeend",
                    '<i class="bi bi-x-circle ms-auto"></i>'
                );

            }

        });

        document.getElementById("quiz-feedback")
            .innerHTML = `

                <div class="quiz-feedback
                    ${acertou ? "acerto" : "erro"}">

                    <strong>

                        ${acertou
                            ? "Resposta correta!"
                            : "Resposta incorreta."}

                    </strong>

                    ${escapar(q.explicacao)}

                </div>

            `;

        const progresso = ((indice + 1) / TOTAL_QUESTOES) * 100;

        conteudo.querySelector(".quiz-progresso-barra")
            .style.width = progresso + "%";

        conteudo.querySelector(".quiz-progresso-texto span:last-child")
            .textContent = progresso + "% concluído";

        document.getElementById("quiz-proxima")
            .hidden = false;

    }


    /* =================================
       PRÓXIMA QUESTÃO
    ================================= */

    function proximaQuestao() {

        if (!respondida) return;

        respondida = false;

        indice++;

        if (indice < TOTAL_QUESTOES) {

            mostrarQuestao();

        } else {

            mostrarResultado();

        }

    }


    /* =================================
       RESULTADO FINAL
    ================================= */

    function mostrarResultado() {

        const erros = TOTAL_QUESTOES - pontos;

        const porcentagem = (pontos / TOTAL_QUESTOES) * 100;

        document.getElementById("quiz-pontuacao")
            .textContent = `${pontos}/${TOTAL_QUESTOES}`;

        document.getElementById("quiz-total-acertos")
            .textContent = pontos;

        document.getElementById("quiz-total-erros")
            .textContent = erros;

        document.getElementById("quiz-circulo")
            .style.background = `conic-gradient(

                #39866c ${porcentagem}%,

                #e6efe9 ${porcentagem}%

            )`;

        let mensagem;

        if (pontos === 10) {

            mensagem = "Desempenho perfeito!";

        } else if (pontos >= 8) {

            mensagem = "Excelente trabalho!";

        } else if (pontos >= 6) {

            mensagem = "Muito bem!";

        } else if (pontos >= 4) {

            mensagem = "Continue praticando!";

        } else {

            mensagem = "Não desista! Tente novamente.";

        }

        document.getElementById("quiz-mensagem")
            .textContent = mensagem;

        // Aguardar o primeiro modal fechar

        modalQuiz.addEventListener("hidden.bs.modal", () => {

            bootstrap.Modal
                .getOrCreateInstance(modalResultado)
                .show();

        }, { once: true });

        bootstrap.Modal
            .getOrCreateInstance(modalQuiz)
            .hide();

    }


    /* =================================
       EVENTOS DOS MODAIS
    ================================= */

    modalQuiz.addEventListener(
        "show.bs.modal",
        mostrarInicio
    );

    document.getElementById("quiz-reiniciar")
        .addEventListener("click", () => {

            modalResultado.addEventListener(
                "hidden.bs.modal",
                () => {

                    bootstrap.Modal
                        .getOrCreateInstance(modalQuiz)
                        .show();

                },
                { once: true }
            );

            bootstrap.Modal
                .getOrCreateInstance(modalResultado)
                .hide();

        });

})();
