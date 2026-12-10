// Usa o mesmo endereço do site, alterando a porta para a do Python.
const enderecoManual = new URL(window.location.href);

const usandoTunel =
  ["localhost", "127.0.0.1"].includes(enderecoManual.hostname) &&
  enderecoManual.port === "8081";

enderecoManual.port = usandoTunel ? "8001" : "8000";
enderecoManual.pathname = "/";
enderecoManual.search = "";
enderecoManual.hash = "";

document.getElementById("linkSlack").href = enderecoManual.href;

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

    const percentual = new Intl.NumberFormat("pt-BR", {
      style: "percent",
      maximumFractionDigits: 2,
    });
    const moeda = new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    function afastamento(ativo) {
      return Number(ativo.mm7) / Number(ativo.mm21) - 1;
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
            label: "Diferença entre MM7 e MM21",
            data: topAtivos.map(afastamento),
            backgroundColor: "#20b875",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (item) => "Diferença: " + percentual.format(item.raw),
              afterLabel: (item) => {
                const ativo = topAtivos[item.dataIndex];
                return [
                  "MM7: " + moeda.format(Number(ativo.mm7)),
                  "MM21: " + moeda.format(Number(ativo.mm21)),
                  "Sinal em " + ativo.data_sinal,
                ];
              },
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
              text: "Diferença (%)",
              color: "#a0aaa8",
            },
            ticks: {
              color: "#a0aaa8",
              callback: (valor) => percentual.format(valor),
            },
            grid: {
              color: "#303a38",
            },
          },
        },
      },
    });

    const sinais = [golden, death];
    const totalSinais = golden + death;
    const tipos = ["Golden Cross", "Death Cross"];
    const rotulos = tipos.map((tipo, indice) => {
      const participacao = totalSinais ? percentual.format(sinais[indice] / totalSinais) : "—";
      return tipo + " (" + participacao + ")";
    });

    new Chart(document.getElementById("graficoRosca"), {
      type: "doughnut",
      data: {
        labels: rotulos,
        datasets: [{
          label: "Ativos",
          data: sinais,
          backgroundColor: ["#20b875", "#e65360"],
          borderColor: "#101719",
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "60%",
        plugins: {
          legend: { labels: { color: "#a0aaa8" } },
          tooltip: {
            callbacks: {
              label: (item) => item.raw === 1 ? "1 ativo" : item.raw + " ativos",
            },
          },
        },
      },
    });
  } catch (erro) {
    console.error("Erro na dashboard:", erro);

    status.textContent =
      "Não foi possível carregar a dashboard. " +
      "Atualize a página para tentar novamente.";
  }
}

carregarDashboard();
