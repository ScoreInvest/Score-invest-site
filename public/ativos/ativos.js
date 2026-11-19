
const botaoPerfil = document.getElementById('botaoPerfil');
const menuPerfil = document.getElementById('menuPerfil');

const botaoCodigoCliente = document.getElementById('botaoCodigoCliente');
const formularioCliente = document.getElementById('formularioCliente');

if (botaoPerfil && menuPerfil) {
    botaoPerfil.addEventListener('click', function () {
        menuPerfil.hidden = !menuPerfil.hidden;

        botaoPerfil.setAttribute(
            'aria-expanded',
            String(!menuPerfil.hidden)
        );
    });
}

if (botaoCodigoCliente && formularioCliente) {
    botaoCodigoCliente.addEventListener('click', function () {
        formularioCliente.hidden = !formularioCliente.hidden;

        botaoCodigoCliente.setAttribute(
            'aria-expanded',
            String(!formularioCliente.hidden)
        );
    });
}

if (formularioCliente) {
    formularioCliente.addEventListener('submit', function (event) {
        event.preventDefault();

        const codigo = document.getElementById('codigoCliente').value.trim();

        if (codigo === '001') {
            window.location.href = 'dashboard-cliente-1.html';
        } else if (codigo === '002') {
            window.location.href = 'dashboard-cliente-2.html';
        } else {
            alert('Código do cliente inválido!');
        }
    });
}

document.addEventListener('click', function (event) {
    if (
        menuPerfil &&
        botaoPerfil &&
        !menuPerfil.contains(event.target) &&
        !botaoPerfil.contains(event.target)
    ) {
        menuPerfil.hidden = true;
        botaoPerfil.setAttribute('aria-expanded', 'false');
    }
});

function formatarMoeda(valor) {
    if (valor === null || valor === undefined) {
        return "—";
    }

    const numero = Number(valor);

    if (!Number.isFinite(numero)) {
        return "—";
    }

    return numero.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarVolume(valor) {
    if (valor === null || valor === undefined) {
        return "—";
    }

    const numero = Number(valor);

    return Number.isFinite(numero)
        ? numero.toLocaleString("pt-BR", {
            maximumFractionDigits: 4
        })
        : "—";
}

async function carregarWatchlist() {
    const tabela = document.getElementById("listaWatchlist");
    const status = document.getElementById("statusWatchlist");

    if (!tabela || !status) return;

    tabela.replaceChildren();
    status.textContent = "Carregando ativos...";

    try {
        const resposta = await fetch("/ativos/watchlist");

        if (!resposta.ok) {
            throw new Error(
                "Falha ao consultar a watchlist. HTTP " + resposta.status
            );
        }

        const ativos = await resposta.json();

        if (!Array.isArray(ativos)) {
            throw new Error("O servidor retornou um formato inesperado.");
        }

        if (ativos.length === 0) {
            status.textContent =
                "Nenhum cruzamento nos últimos 5 pregões disponíveis.";
            return;
        }

        status.textContent =
            ativos.length + " ativo(s) com cruzamento no período.";

        const fragmento = document.createDocumentFragment();

        ativos.forEach(function (ativo) {
            const linha = document.createElement("tr");
            const golden = ativo.sinal === "GOLDEN_CROSS";

            const valores = [
                ativo.ticker,
                ativo.data_sinal,
                formatarMoeda(ativo.preco_abertura),
                formatarMoeda(ativo.preco_fechamento),
                formatarMoeda(ativo.preco_maximo),
                formatarMoeda(ativo.preco_minimo),
                formatarVolume(ativo.volume),
                formatarMoeda(ativo.mm7),
                formatarMoeda(ativo.mm21),
                golden ? "Golden Cross — Alta" : "Death Cross — Baixa"
            ];

            valores.forEach(function (valor, indice) {
                const celula = document.createElement("td");
                celula.textContent = valor;

                if (indice === valores.length - 1) {
                    celula.classList.add(
                        golden ? "positivo" : "negativo"
                    );
                }

                linha.appendChild(celula);
            });

            fragmento.appendChild(linha);
        });

        tabela.appendChild(fragmento);
    } catch (erro) {
        console.error("Erro ao carregar watchlist:", erro);

        status.textContent =
            "Não foi possível carregar os ativos. Tente atualizar a página.";
    }
}

console.log("Auth:", window.auth);

if (window.auth && window.auth.temPermissao("VIEW_MARKET_DATA")) {
    console.log("Permissão concedida. Carregando Watchlist...");
    carregarWatchlist();
} else {
    console.error("Usuário sem permissão VIEW_MARKET_DATA");

    const status = document.getElementById("statusWatchlist");

    if (status) {
        status.textContent = "Acesso não autorizado para visualizar os ativos.";
    }
}