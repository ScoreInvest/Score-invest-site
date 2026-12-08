(function () {
    const chave = "scoreinvest.watchlist.v1";
    const validade = 5 * 60 * 1000;

    let pendente = null;

    function lerCache() {
        try {
            const cache = JSON.parse(sessionStorage.getItem(chave));

            if (
                cache
                && Array.isArray(cache.ativos)
                && Number.isFinite(cache.salvoEm)
                && Date.now() - cache.salvoEm >= 0
                && Date.now() - cache.salvoEm < validade
            ) {
                return cache.ativos;
            }
        } catch (erro) {
            // Se o armazenamento falhar, consulta normalmente.
        }

        return null;
    }

    function obter() {
        const cache = lerCache();

        if (cache !== null) {
            return Promise.resolve(cache);
        }

        if (pendente) {
            return pendente;
        }

        pendente = fetch("/ativos/watchlist", {
            cache: "no-store"
        })
            .then(async function (resposta) {
                if (!resposta.ok) {
                    throw new Error("Erro HTTP " + resposta.status);
                }

                const ativos = await resposta.json();

                if (!Array.isArray(ativos)) {
                    throw new Error("Resposta inválida da watchlist.");
                }

                try {
                    sessionStorage.setItem(chave, JSON.stringify({
                        salvoEm: Date.now(),
                        ativos: ativos
                    }));
                } catch (erro) {
                    // Os dados continuam disponíveis nesta página.
                }

                return ativos;
            })
            .finally(function () {
                pendente = null;
            });

        return pendente;
    }

    function limpar() {
        try {
            sessionStorage.removeItem(chave);
        } catch (erro) {
            // A próxima página fará a consulta normalmente.
        }
    }

    window.watchlistDados = {
        obter: obter,
        limpar: limpar
    };
})();