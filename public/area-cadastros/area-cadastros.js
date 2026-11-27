var idUsuario = localStorage.getItem("ID_USUARIO");
var role = localStorage.getItem("ROLE_USUARIO");

document.querySelectorAll("[data-perfil]").forEach(function (elemento) {
    if (!elemento.dataset.perfil.split(",").includes(role)) {
        elemento.remove();
    }
});

function abrirPainel(id) {
    document.querySelectorAll(".painel").forEach(function (painel) {
        painel.classList.toggle("ativo", painel.id === id);
    });

    document.querySelectorAll(".side button[data-painel]").forEach(function (botao) {
        botao.classList.toggle("ativo", botao.dataset.painel === id);
    });
}

document.querySelectorAll("[data-painel]").forEach(function (botao) {
    botao.addEventListener("click", function () {
        abrirPainel(botao.dataset.painel);
    });
});

var campoCnpj = document.getElementById("ipt_cnpj");

if (campoCnpj) {
    campoCnpj.addEventListener("input", function () {
        var numeros = campoCnpj.value.replace(/\D/g, "");

        var mascara = numeros.slice(0, 2);
        if (numeros.length > 2) mascara += "." + numeros.slice(2, 5);
        if (numeros.length > 5) mascara += "." + numeros.slice(5, 8);
        if (numeros.length > 8) mascara += "/" + numeros.slice(8, 12);
        if (numeros.length > 12) mascara += "-" + numeros.slice(12, 14);

        campoCnpj.value = mascara;
    });
}

var formEmpresa = document.getElementById("form-empresa");
var seletorEmpresa = document.getElementById("empresa_funcionario");
function campo(id) {
    return document.getElementById(id);
}
function botaoAcao(texto, acao, classe) {
    var botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = texto;
    botao.className = "acao " + (classe || "");
    botao.onclick = acao;
    return botao;
}

async function listarEmpresas() {
    try {
        var resposta = await fetch("/empresas/listar/" + idUsuario);
        if (!resposta.ok) { alert(await resposta.text()); return; }
        var empresas = await resposta.json();
        var corpo = campo("corpo_empresas");
        corpo.innerHTML = "";
        var anterior = seletorEmpresa ? seletorEmpresa.value : "";
        if (seletorEmpresa) seletorEmpresa.innerHTML = "";
        empresas.forEach(function (empresa) {
            var linha = document.createElement("tr");
            [empresa.id_empresa, empresa.nome, empresa.cnpj || "", empresa.ativo == 1 ? "Ativa" : "Inativa"].forEach(function (valor) {
                var celula = document.createElement("td");
                celula.textContent = valor;
                linha.appendChild(celula);
            });
            var acoes = document.createElement("td");
            acoes.appendChild(botaoAcao("Editar", function () { prepararEmpresa(empresa); }));
            if (empresa.id_empresa != 1 && empresa.ativo == 1) {
                acoes.appendChild(botaoAcao("Desativar", function () { mudarEmpresa(empresa); }, "perigo"));
            }
            linha.appendChild(acoes);
            corpo.appendChild(linha);
            if (seletorEmpresa && empresa.ativo == 1) seletorEmpresa.add(new Option(empresa.nome, empresa.id_empresa));
        });
        if (seletorEmpresa) {
            if (Array.from(seletorEmpresa.options).some(function (opcao) {
                return opcao.value == anterior;
            })) {
                seletorEmpresa.value = anterior;
            }
            listarFuncionarios();
        }
    } catch (erro) { alert("Erro ao listar empresas: " + erro.message); }
}
function prepararEmpresa(empresa) {
    campo("ipt_id_empresa").value = empresa.id_empresa;
    campo("ipt_nome_empresa").value = empresa.nome;
    campo("ipt_cnpj").value = empresa.cnpj || "";
    campo("btn_empresa").disabled = false;
    campo("btn_cancelar_empresa").hidden = false;
}
function cancelarEmpresa() {
    formEmpresa.reset();
    campo("ipt_id_empresa").value = "";
    campo("btn_empresa").disabled = true;
    campo("btn_cancelar_empresa").hidden = true;
}
async function mudarEmpresa(empresa) {
    if (!confirm("Encerrar a empresa? Todos os usuários perderão acesso e não haverá reativação pela interface.")) return;
    try {
        var resposta = await fetch("/empresas/desativar/" + empresa.id_empresa, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idUsuarioServer: idUsuario })
        });
        alert(await resposta.text());
        if (resposta.ok) window.auth.sair();
    } catch (erro) { alert(erro.message); }
}
if (formEmpresa) {
    campo("btn_cancelar_empresa").onclick = cancelarEmpresa;
    formEmpresa.addEventListener("submit", async function(event) {
        event.preventDefault();
        var id = campo("ipt_id_empresa").value;
        if (!id) return;
        try {
            var resposta = await fetch("/empresas/editar/" + id, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    idUsuarioServer: idUsuario,
                    nomeEmpresaServer: campo("ipt_nome_empresa").value.trim(),
                    cnpjServer: campo("ipt_cnpj").value
                })
            });
            alert(await resposta.text());
            if (resposta.ok) {
                cancelarEmpresa();
                listarEmpresas();
            }
        } catch (erro) { alert(erro.message); }
    });
}

var formFuncionario = document.getElementById("form-funcionario");

async function listarFuncionarios() {
    try {
        if (!formFuncionario || (seletorEmpresa && !seletorEmpresa.value)) return;
        var resposta = await fetch("/funcionarios/listar/" + idUsuario);

        if (!resposta.ok) {
            alert(await resposta.text());
            return;
        }

        var funcionarios = await resposta.json();
        var corpo = document.getElementById("corpo_funcionarios");

        corpo.innerHTML = "";

        funcionarios.forEach(function (funcionario) {
            var linha = document.createElement("tr");

            var colunas = [
                funcionario.nome,
                funcionario.email,
                funcionario.perfil == "ADMIN" ? "Gerente" : "Analista",
                funcionario.ativo == 1 ? "Ativo" : "Inativo"
            ];

            for (var i = 0; i < colunas.length; i++) {
                var celula = document.createElement("td");
                celula.textContent = colunas[i];
                linha.appendChild(celula);
            }

            var acoes = document.createElement("td");

            if (funcionario.ativo == 1) {
                var botaoEditar = document.createElement("button");
                botaoEditar.textContent = "Editar";

                botaoEditar.onclick = function () {
                    prepararEdicao(funcionario);
                };

                var botaoDesativar = document.createElement("button");
                botaoDesativar.textContent = "Desativar";

                botaoDesativar.onclick = function () {
                    desativarFuncionario(funcionario.id_usuario);
                };

                acoes.appendChild(botaoEditar);
                acoes.appendChild(botaoDesativar);
            } else {
                acoes.appendChild(botaoAcao("Reativar", function () { desativarFuncionario(funcionario.id_usuario, true); }));
            }

            linha.appendChild(acoes);
            corpo.appendChild(linha);
        });

    } catch (erro) {
        console.error(erro);
        alert("Erro ao listar funcionários: " + erro.message);
    }
}

if (formFuncionario) {
    formFuncionario.addEventListener("submit", async function (event) {
        event.preventDefault();

        var idFuncionario = document.getElementById("ipt_id_funcionario").value;
        var nome = document.getElementById("ipt_nome_funcionario").value.trim();
        var email = document.getElementById("ipt_email_funcionario").value.trim();
        var senha = document.getElementById("ipt_senha_funcionario").value;

        var url = "/funcionarios/cadastrar";
        var metodo = "POST";

        if (idFuncionario != "") {
            url = "/funcionarios/editar/" + idFuncionario;
            metodo = "PUT";
        }

        try {
            var resposta = await fetch(url, {
                method: metodo,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    idUsuarioServer: idUsuario,
                    nomeServer: nome,
                    emailServer: email,
                    senhaServer: senha,
                    perfilServer: campo("perfil_funcionario") ? campo("perfil_funcionario").value : "ANALISTA"
                })
            });

            if (!resposta.ok) {
                alert(await resposta.text());
                return;
            }

            alert(await resposta.text());

            cancelarEdicao();
            listarFuncionarios();

        } catch (erro) {
            console.error(erro);
            alert("Erro ao salvar funcionário: " + erro.message);
        }
    });

    document.getElementById("btn_cancelar_edicao")
        .addEventListener("click", cancelarEdicao);

    if (!seletorEmpresa) listarFuncionarios();
}

function prepararEdicao(funcionario) {
    document.getElementById("ipt_id_funcionario").value = funcionario.id_usuario;
    document.getElementById("ipt_nome_funcionario").value = funcionario.nome;
    document.getElementById("ipt_email_funcionario").value = funcionario.email;

    var campoSenha = document.getElementById("ipt_senha_funcionario");

    campoSenha.value = "";
    campoSenha.required = false;
    campoSenha.disabled = true;

    if (campo("perfil_funcionario")) {
        campo("perfil_funcionario").value = funcionario.perfil;
        campo("perfil_funcionario").disabled = true;
    }
    document.getElementById("btn_funcionario").textContent = "Salvar alterações";
    document.getElementById("btn_cancelar_edicao").hidden = false;
}

function cancelarEdicao() {
    formFuncionario.reset();
    if (campo("perfil_funcionario")) campo("perfil_funcionario").disabled = false;

    document.getElementById("ipt_id_funcionario").value = "";

    var campoSenha = document.getElementById("ipt_senha_funcionario");

    campoSenha.required = true;
    campoSenha.disabled = false;

    document.getElementById("btn_funcionario").textContent = "Cadastrar funcionário";
    document.getElementById("btn_cancelar_edicao").hidden = true;
}

async function desativarFuncionario(idFuncionario, reativar) {
    var confirmar = confirm(reativar ? "Deseja reativar este funcionário?" : "Deseja desativar este funcionário?");

    if (!confirmar) {
        return;
    }

    try {
        var resposta = await fetch("/funcionarios/" + (reativar ? "reativar/" : "desativar/") + idFuncionario, {
            method: reativar ? "PUT" : "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                idUsuarioServer: idUsuario
            })
        });

        if (!resposta.ok) {
            alert(await resposta.text());
            return;
        }

        alert(await resposta.text());

        cancelarEdicao();
        listarFuncionarios();

    } catch (erro) {
        console.error(erro);
        alert("Erro ao desativar funcionário: " + erro.message);
    }
}

if (seletorEmpresa) {
    seletorEmpresa.onchange = function () {
        cancelarEdicao();
        listarFuncionarios();
    };
}
if (formEmpresa) listarEmpresas();
