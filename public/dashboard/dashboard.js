const botaoPerfil = document.getElementById("botaoPerfil");
const menuPerfil = document.getElementById("menuPerfil");

if (botaoPerfil && menuPerfil) {
    botaoPerfil.addEventListener("click", function () {
        menuPerfil.hidden = !menuPerfil.hidden;

        botaoPerfil.setAttribute(
            "aria-expanded",
            String(!menuPerfil.hidden)
        );
    });

    document.addEventListener("click", function (evento) {
        if (
            !menuPerfil.contains(evento.target)
            && !botaoPerfil.contains(evento.target)
        ) {
            menuPerfil.hidden = true;
            botaoPerfil.setAttribute("aria-expanded", "false");
        }
    });
}

async function carregarDashboard() {
    const status = document.getElementById("statusDashboard");

    try {
        const resposta = await fetch("/ativos/watchlist", {
            cache: "no-store"
        });

        if (!resposta.ok) {
            throw new Error("Erro HTTP " + resposta.status);
        }

        const ativos = await resposta.json();

        if (!Array.isArray(ativos)) {
            throw new Error(
                "Formato inesperado na resposta da watchlist."
            );
        }

        const golden = ativos.filter(
            ativo => ativo.sinal === "GOLDEN_CROSS"
        ).length;

        const death = ativos.filter(
            ativo => ativo.sinal === "DEATH_CROSS"
        ).length;

        const datas = [
            ...new Set(ativos.map(ativo => ativo.data_sinal))
        ].sort(function (a, b) {
            const dataA = a.split("/").reverse().join("-");
            const dataB = b.split("/").reverse().join("-");

            return dataA.localeCompare(dataB);
        });

        document.getElementById("totalSinais").textContent =
            ativos.length;

        document.getElementById("totalGolden").textContent =
            golden;

        document.getElementById("totalDeath").textContent =
            death;

        document.getElementById("ultimoSinal").textContent =
            datas.length ? datas[datas.length - 1] : "—";

        if (ativos.length === 0) {
            status.textContent =
                "Nenhum ativo com cruzamento nos últimos "
                + "5 pregões disponíveis.";

            return;
        }

        status.textContent =
            "Último cruzamento de cada ativo nos últimos "
            + "5 pregões disponíveis na base.";

        if (typeof Chart === "undefined") {
            status.textContent +=
                " A biblioteca dos gráficos não carregou.";

            return;
        }

        function contarPorData(sinal) {
            return datas.map(function (data) {
                return ativos.filter(function (ativo) {
                    return ativo.data_sinal === data
                        && ativo.sinal === sinal;
                }).length;
            });
        }

        const legenda = {
            labels: {
                color: "#a0aaa8"
            }
        };

        new Chart(document.getElementById("graficoBarras"), {
            type: "bar",
            data: {
                labels: datas,
                datasets: [
                    {
                        label: "Golden Cross",
                        data: contarPorData("GOLDEN_CROSS"),
                        backgroundColor: "#20b875"
                    },
                    {
                        label: "Death Cross",
                        data: contarPorData("DEATH_CROSS"),
                        backgroundColor: "#e65360"
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: legenda
                },
                scales: {
                    x: {
                        ticks: {
                            color: "#a0aaa8"
                        }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0,
                            color: "#a0aaa8"
                        },
                        grid: {
                            color: "#303a38"
                        }
                    }
                }
            }
        });

        new Chart(document.getElementById("graficoRosca"), {
            type: "doughnut",
            data: {
                labels: ["Golden Cross", "Death Cross"],
                datasets: [
                    {
                        label: "Ativos",
                        data: [golden, death],
                        backgroundColor: ["#20b875", "#e65360"],
                        borderColor: "#101719",
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "60%",
                plugins: {
                    legend: legenda
                }
            }
        });

    } catch (erro) {
        console.error("Erro na dashboard:", erro);

        status.textContent =
            "Não foi possível carregar a dashboard. "
            + "Atualize a página para tentar novamente.";
    }
}

carregarDashboard();