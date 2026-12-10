(function () {
    const botao = document.getElementById("botaoPerfil");
    const menu = document.getElementById("menuPerfil");
    if (!botao || !menu) return;

    function mostrarMenu(aberto) {
        menu.hidden = !aberto;
        botao.setAttribute("aria-expanded", String(aberto));
    }

    botao.addEventListener("click", function () {
        mostrarMenu(menu.hidden);
    });

    document.addEventListener("click", function (evento) {
        if (!menu.hidden && !menu.contains(evento.target) && !botao.contains(evento.target)) {
            mostrarMenu(false);
        }
    });

    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape" && !menu.hidden) {
            mostrarMenu(false);
            botao.focus();
        }
    });
})();
