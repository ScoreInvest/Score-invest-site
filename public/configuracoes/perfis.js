(function () {

    const role = localStorage.getItem("ROLE_USUARIO");

    if (role !== "SCOREINVEST_ADMIN") {
        return;
    }

    const secao = document.getElementById("secaoPerfis");
    const formulario = document.getElementById("formPerfil");
    const nome = document.getElementById("nomePerfil");
    const listaPermissoes = document.getElementById("listaPermissoes");
    const listaPerfis = document.getElementById("listaPerfis");
    const status = document.getElementById("statusPerfis");
    const salvar = document.getElementById("salvarPerfil");
    const cancelar = document.getElementById("cancelarEdicao");

    const protegidos = [
        "SCOREINVEST_ADMIN",
        "ADMIN",
        "ANALISTA"
    ];

    let idEdicao = null;

    async function requisitar(rota, metodo = "GET", corpo) {

        const resposta = await fetch("/perfis" + rota, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " +
                    localStorage.getItem("TOKEN_ACESSO")
            },
            body: corpo ? JSON.stringify(corpo) : undefined
        });

        if (!resposta.ok) {
            throw new Error(await resposta.text());
        }

        if (resposta.status === 204) {
            return null;
        }

        return resposta.json();
    }

    async function carregarPermissoes() {

        const permissoes = await requisitar("/permissoes");

        listaPermissoes.replaceChildren();

        permissoes.forEach(function (permissao) {

            const label = document.createElement("label");
            label.className = "opcao-notificacao";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.value = permissao.id;

            label.append(
                checkbox,
                document.createTextNode(permissao.nome)
            );

            listaPermissoes.appendChild(label);
        });
    }

    async function carregarPerfis() {

        const perfis = await requisitar("/listar");

        listaPerfis.replaceChildren();

        perfis.forEach(function (perfil) {

            const bloco = document.createElement("div");
            bloco.className = "bloco-notificacao";

            const titulo = document.createElement("h3");
            titulo.textContent = perfil.nome;

            const descricao = document.createElement("p");

            descricao.textContent = perfil.permissoes
                .map(p => p.nome)
                .join(", ") || "Sem permissões";

            bloco.append(titulo, descricao);

            if (protegidos.includes(perfil.nome.toUpperCase())) {

                const aviso = document.createElement("p");
                aviso.textContent = "Perfil protegido do sistema";

                bloco.appendChild(aviso);

            } else {

                const editar = document.createElement("button");
                editar.className = "acao-notificacao";
                editar.textContent = "Editar";

                editar.onclick = function () {
                    editarPerfil(perfil);
                };

                const excluir = document.createElement("button");
                excluir.className = "acao-notificacao";
                excluir.textContent = "Excluir";
                excluir.style.marginLeft = "10px";

                excluir.onclick = function () {
                    excluirPerfil(perfil);
                };

                bloco.append(editar, excluir);
            }

            listaPerfis.appendChild(bloco);
        });
    }

    function editarPerfil(perfil) {

        idEdicao = perfil.id;
        nome.value = perfil.nome;

        const ids = perfil.permissoes.map(p => p.id);

        listaPermissoes
            .querySelectorAll("input")
            .forEach(function (campo) {
                campo.checked = ids.includes(Number(campo.value));
            });

        salvar.textContent = "Salvar alterações";
        cancelar.hidden = false;

        formulario.scrollIntoView({
            behavior: "smooth"
        });
    }

    function limparFormulario() {

        idEdicao = null;
        formulario.reset();
        salvar.textContent = "Cadastrar perfil";
        cancelar.hidden = true;
    }

    formulario.addEventListener("submit", async function (evento) {

        evento.preventDefault();

        const permissoes = Array.from(
            listaPermissoes.querySelectorAll("input:checked")
        ).map(campo => Number(campo.value));

        const dados = {
            nome: nome.value.trim(),
            permissoes: permissoes
        };

        salvar.disabled = true;

        try {

            if (idEdicao === null) {

                await requisitar("/cadastrar", "POST", dados);

                status.textContent = "Perfil cadastrado com sucesso!";

            } else {

                await requisitar(
                    "/editar/" + idEdicao,
                    "PUT",
                    dados
                );

                status.textContent = "Perfil atualizado com sucesso!";
            }

            limparFormulario();
            await carregarPerfis();

        } catch (erro) {

            status.textContent = erro.message;

        } finally {

            salvar.disabled = false;
        }
    });

    async function excluirPerfil(perfil) {

        if (!confirm("Deseja excluir o perfil " + perfil.nome + "?")) {
            return;
        }

        try {

            await requisitar("/excluir/" + perfil.id, "DELETE");

            if (idEdicao === perfil.id) {
                limparFormulario();
            }

            status.textContent = "Perfil excluído com sucesso!";

            await carregarPerfis();

        } catch (erro) {

            status.textContent = erro.message;
        }
    }

    cancelar.addEventListener("click", limparFormulario);

    async function iniciar() {

        try {

            await carregarPermissoes();
            await carregarPerfis();

            secao.hidden = false;

        } catch (erro) {

            secao.hidden = false;
            formulario.hidden = true;
            status.textContent = erro.message;
        }
    }

    iniciar();

})();
