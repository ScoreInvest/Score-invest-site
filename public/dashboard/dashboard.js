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

    const tema = getComputedStyle(document.documentElement);
    const corTexto = tema.getPropertyValue("--texto-secundario").trim();
    const corGrade = tema.getPropertyValue("--grade-grafico").trim();
    const corPainel = tema.getPropertyValue("--fundo-card").trim();
    const corAlta = tema.getPropertyValue("--verde-grafico").trim();
    const corBaixa = tema.getPropertyValue("--vermelho").trim();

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

    const porTicker = (a, b) => a.ticker.localeCompare(b.ticker, "pt-BR");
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
      .sort((a, b) => afastamento(b) - afastamento(a) || porTicker(a, b))
      .slice(0, 10);

    const seletorOrdem = document.getElementById("ordemTopAtivos");

    function ordenarAtivos() {
      const comparar = seletorOrdem.value === "ticker"
        ? porTicker
        : (a, b) => afastamento(a) - afastamento(b) || porTicker(a, b);
      topAtivos.sort(comparar);
    }

    ordenarAtivos();
    const graficoBarras = new Chart(document.getElementById("graficoBarras"), {
      type: "bar",
      data: {
        labels: topAtivos.map((ativo) => ativo.ticker),
        datasets: [
          {
            label: "Diferença entre MM7 e MM21",
            data: topAtivos.map(afastamento),
            backgroundColor: corAlta,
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
              color: corTexto,
              autoSkip: false,
              minRotation: 45,
              maxRotation: 60,
            },
            grid: {
              color: corGrade,
            },
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Diferença (%)",
              color: corTexto,
            },
            ticks: {
              color: corTexto,
              callback: (valor) => percentual.format(valor),
            },
            grid: {
              color: corGrade,
            },
          },
        },
      },
    });

    seletorOrdem.disabled = topAtivos.length < 2;
    seletorOrdem.addEventListener("change", function () {
      ordenarAtivos();
      graficoBarras.data.labels = topAtivos.map((ativo) => ativo.ticker);
      graficoBarras.data.datasets[0].data = topAtivos.map(afastamento);
      graficoBarras.update();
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
          backgroundColor: [corAlta, corBaixa],
          borderColor: corPainel,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "60%",
        plugins: {
          legend: { labels: { color: corTexto } },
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
