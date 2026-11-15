const ativosModel = require("../models/ativosModel");

async function buscarWatchlist(req, res) {
    try {
        const ativos = await ativosModel.buscarWatchlist();

        return res.status(200).json(ativos);
    } catch (erro) {
        console.error("Erro ao buscar watchlist:", erro);

        return res.status(500).json({
            mensagem: "Não foi possível carregar a watchlist."
        });
    }
}

module.exports = {
    buscarWatchlist
};