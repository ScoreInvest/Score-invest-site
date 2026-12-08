const formulario = document.getElementById("formNotificacoes");
const ativo = document.getElementById("notificacaoAtiva");
const botaoSalvar = document.getElementById("salvarNotificacoes");
const statusNotificacoes = document.getElementById("statusNotificacoes");
const linkManual = document.getElementById("abrirFormulario");
const canalSlack = document.getElementById("canalSlack");

// Usa o mesmo endereço do site, alterando a porta para a do Python.
const enderecoManual = new URL(window.location.href);

const usandoTunel =
  ["localhost", "127.0.0.1"].includes(enderecoManual.hostname) &&
  enderecoManual.port === "8081";

enderecoManual.port = usandoTunel ? "8001" : "8000";
enderecoManual.pathname = "/";
enderecoManual.search = "";
enderecoManual.hash = "";

linkManual.href = enderecoManual.href;

async function requisitarConfiguracao(opcoes = {}) {
  const token = localStorage.getItem("TOKEN_ACESSO");

  if (!token) {
    throw new Error("Saia e entre novamente para configurar as notificações.");
  }

  const resposta = await fetch("/notificacoes", {
    ...opcoes,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(
      dados.mensagem || "Não foi possível processar a configuração.",
    );
  }

  return dados;
}

async function carregarConfiguracao() {
  try {
    const dados = await requisitarConfiguracao();
    canalSlack.value = dados.canal || "";
    canalSlack.disabled = false;

    ativo.checked = dados.ativo;
    ativo.disabled = false;
    botaoSalvar.disabled = false;

    statusNotificacoes.textContent = "Configuração carregada.";
  } catch (erro) {
    statusNotificacoes.textContent = erro.message;
  }
}

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  botaoSalvar.disabled = true;
  statusNotificacoes.textContent = "Salvando...";

  try {
    const dados = await requisitarConfiguracao({
      method: "PUT",
      body: JSON.stringify({
        ativo: ativo.checked,
        canal: canalSlack.value.trim(),
      }),
    });

    statusNotificacoes.textContent = dados.mensagem;
  } catch (erro) {
    statusNotificacoes.textContent = erro.message;
  } finally {
    botaoSalvar.disabled = false;
  }
});

carregarConfiguracao();
