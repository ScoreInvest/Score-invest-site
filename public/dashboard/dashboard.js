const botaoPerfil = document.getElementById("botaoPerfil");
const menuPerfil = document.getElementById("menuPerfil");

if (botaoPerfil && menuPerfil) {
  botaoPerfil.addEventListener("click", function () {
    menuPerfil.hidden = !menuPerfil.hidden;

    botaoPerfil.setAttribute("aria-expanded", String(!menuPerfil.hidden));
  });

  document.addEventListener("click", function (evento) {
    if (
      !menuPerfil.contains(evento.target) &&
      !botaoPerfil.contains(evento.target)
    ) {
      menuPerfil.hidden = true;
      botaoPerfil.setAttribute("aria-expanded", "false");
    }
  });
}

async function carregarDashboard() {
  const status = document.getElementById("statusDashboard");

  try {
    const ativos = await window.watchlistDados.obter();

    if (!Array.isArray(ativos)) {
      throw new Error("Formato inesperado na resposta da watchlist.");
    }

    const golden = ativos.filter(
      (ativo) => ativo.sinal === "GOLDEN_CROSS",
    ).length;

    const death = ativos.filter(
      (ativo) => ativo.sinal === "DEATH_CROSS",
    ).length;

    const datas = [...new Set(ativos.map((ativo) => ativo.data_sinal))].sort(
      function (a, b) {
        const dataA = a.split("/").reverse().join("-");
        const dataB = b.split("/").reverse().join("-");

        return dataA.localeCompare(dataB);
      },
    );

    document.getElementById("totalSinais").textContent = ativos.length;

    document.getElementById("totalGolden").textContent = golden;

    document.getElementById("totalDeath").textContent = death;

    document.getElementById("ultimoSinal").textContent = datas.length
      ? datas[datas.length - 1]
      : "—";

    if (ativos.length === 0) {
      status.textContent =
        "Nenhum ativo com cruzamento nos últimos " + "5 pregões disponíveis.";

      return;
    }

    status.textContent =
      "Último cruzamento de cada ativo nos últimos " +
      "5 pregões disponíveis na base.";

    if (typeof Chart === "undefined") {
      status.textContent += " A biblioteca dos gráficos não carregou.";

      return;
    }

    const legenda = {
      labels: {
        color: "#a0aaa8",
      },
    };

    function afastamento(ativo) {
      return (Number(ativo.mm7) / Number(ativo.mm21) - 1) * 100;
    }

    const topAtivos = ativos
      .filter(
        (ativo) =>
          ativo.sinal === "GOLDEN_CROSS" &&
          ativo.mm7 != null &&
          ativo.mm21 != null &&
          Number.isFinite(Number(ativo.mm7)) &&
          Number.isFinite(Number(ativo.mm21)) &&
          Number(ativo.mm21) > 0,
      )
      .sort((a, b) => afastamento(b) - afastamento(a))
      .slice(0, 10);

    new Chart(document.getElementById("graficoBarras"), {
      type: "bar",
      data: {
        labels: topAtivos.map((ativo) => ativo.ticker),
        datasets: [
          {
            label: "MM7",
            data: topAtivos.map((ativo) => Number(ativo.mm7)),
            backgroundColor: "#20b875",
          },
          {
            label: "MM21",
            data: topAtivos.map((ativo) => Number(ativo.mm21)),
            backgroundColor: "#078cf0",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: legenda,
          tooltip: {
            callbacks: {
              afterTitle: (itens) =>
                "Sinal em " + topAtivos[itens[0].dataIndex].data_sinal,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: "#a0aaa8",
              autoSkip: false,
              minRotation: 45,
              maxRotation: 60,
            },
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Preço (R$)",
              color: "#a0aaa8",
            },
            ticks: {
              color: "#a0aaa8",
            },
            grid: {
              color: "#303a38",
            },
          },
        },
      },
    });

    new Chart(document.getElementById("graficoRosca"), {
    type: "doughnut",
    data: {
        labels: ["Golden Cross", "Death Cross"],
        datasets: [{
            label: "Ativos",
            data: [golden, death],
            backgroundColor: ["#20b875", "#e65360"],
            borderColor: "#101719",
            borderWidth: 2
        }]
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
      "Não foi possível carregar a dashboard. " +
      "Atualize a página para tentar novamente.";
  }
}

carregarDashboard();
