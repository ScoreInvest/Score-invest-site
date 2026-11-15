const database = require("../database/config")


function buscarWatchlist(){
    const instrucaoSql = `
    WITH ultimos_pregoes as (
        SELECT DISTINCT data_cotacao
        FROM scoreinvest.cotacoes
        ORDER BY data_cotacao DESC 
        LIMIT 5 
    ),
    sinais_recentes as (
    SELECT
                v.id,
                v.ticker,
                v.data_cotacao,
                v.mm7,
                v.mm21,
                v.sinal,
                ROW_NUMBER() OVER (
                    PARTITION BY v.ticker
                    ORDER BY v.data_cotacao DESC, v.id DESC
                ) AS posicao
            FROM scoreinvest.vw_indicadores_tecnicos v
            JOIN ultimos_pregoes p
                ON p.data_cotacao = v.data_cotacao
          WHERE v.sinal COLLATE utf8mb4_unicode_ci
    IN ('GOLDEN_CROSS', 'DEATH_CROSS')
    )
            SELECT
            s.ticker,
            DATE_FORMAT(s.data_cotacao, '%d/%m/%Y') AS data_sinal,
            c.preco_abertura,
            c.preco_fechamento,
            c.preco_maximo,
            c.preco_minimo,
            c.volume,
            s.mm7,
            s.mm21,
            s.sinal
        FROM sinais_recentes s
        JOIN scoreinvest.cotacoes c
            ON c.id = s.id
        WHERE s.posicao = 1
        ORDER BY s.data_cotacao DESC, s.ticker;
    `;
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarWatchlist
};