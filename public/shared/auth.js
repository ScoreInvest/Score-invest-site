
(function () {
    function obterPermissoes() {
        try {
            const permissoes = JSON.parse(
                localStorage.getItem("PERMISSOES_USUARIO") || "[]"
            );

            return Array.isArray(permissoes)
                ? permissoes.filter(item => typeof item === "string")
                : [];
        } catch {
            return [];
        }
    }

    const permissoes = obterPermissoes();
    const role = localStorage.getItem("ROLE_USUARIO");
    const nomeUsuario = localStorage.getItem("NOME_USUARIO") || "";

    function temPermissao(permissao) {
        return permissoes.includes(permissao);
    }

    function sair() {
        [
            "ID_USUARIO",
            "NOME_USUARIO",
            "EMAIL_USUARIO",
            "EMPRESA_ID",
            "ROLE_USUARIO",
            "PERMISSOES_USUARIO",
            "TOKEN_ACESSO"
        ].forEach(function (chave) {
            localStorage.removeItem(chave);
        });

        window.location.replace("/login/login.html");
    }

    window.auth = {
        temPermissao,
        sair
    };

    if (!localStorage.getItem("ID_USUARIO")) {
        window.location.replace("/login/login.html");
        return;
    }

    const exigidas = (document.body.dataset.permissoes || "")
        .split(",")
        .map(item => item.trim())
        .filter(Boolean);

    if (
        exigidas.length > 0 &&
        !exigidas.some(temPermissao) &&
        role !== document.body.dataset.perfilAcesso
    ) {
        alert("Seu perfil não tem acesso a esta página.");
        window.location.replace("/index/index.html");
        return;
    }

    const podeGerenciarCadastro =
        temPermissao("MANAGE_ENTERPRISE") || temPermissao("MANAGE_USERS");

    if (!podeGerenciarCadastro) {
        document.querySelectorAll("[data-cadastro-empresa-funcionario]").forEach(function (elemento) {
            elemento.remove();
        });
    }

    document.querySelectorAll("[data-permissao]").forEach(function (elemento) {
        if (!temPermissao(elemento.dataset.permissao)) {
            elemento.remove();
        }
    });

    document.querySelectorAll("[data-nome-usuario]").forEach(function (elemento) {
        elemento.textContent = nomeUsuario;
    });

    var nomePerfil = "";

    if (role == "SCOREINVEST_ADMIN") {
        nomePerfil = "Administrador ScoreInvest";
    } else if (role == "ADMIN") {
        nomePerfil = "Gerente";
    } else if (role == "ANALISTA") {
        nomePerfil = "Analista Financeiro";
    }

    document.querySelectorAll("[data-nome-perfil]").forEach(function (elemento) {
        elemento.textContent = nomePerfil;
    });

    document.querySelectorAll("[data-inicial-usuario]").forEach(function (elemento) {
        elemento.textContent = nomeUsuario.trim().charAt(0).toUpperCase() || elemento.textContent.trim() || "?";
    });

    document.querySelectorAll("[data-area-cadastros]").forEach(function (elemento) {
        if (
            role !== "SCOREINVEST_ADMIN" &&
            (role !== "ADMIN" || !podeGerenciarCadastro)
        ) {
            elemento.remove();
        }
    });

    document.querySelectorAll("[data-sair]").forEach(function (botao) {
        botao.addEventListener("click", sair);
    });

})();
