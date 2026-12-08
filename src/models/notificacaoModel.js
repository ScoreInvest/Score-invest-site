var database = require("../database/config");

async function usuarioAtivo(idUsuario) {
    var usuarios = await database.executar(`
        SELECT u.id_usuario
        FROM usuario u
        JOIN empresa e ON e.id_empresa = u.id_empresa
        WHERE u.id_usuario = ?
          AND u.ativo = 1
          AND e.ativo = 1
    `, [idUsuario]);

    return usuarios.length === 1;
}

async function buscar(idUsuario) {
    var dados = await database.executar(`
        SELECT ativo
        FROM configuracao_notificacao
        WHERE id_usuario = ?
          AND canal = 'SLACK'
          AND tipo_alerta = 'EXECUCAO_ETL'
    `, [idUsuario]);

    return {
        ativo: dados.length > 0 && Number(dados[0].ativo) === 1
    };
}

function salvar(idUsuario, ativo) {
    var valor = ativo ? 1 : 0;

    return database.executar(`
        INSERT INTO configuracao_notificacao
            (id_usuario, canal, intervalo_minutos, tipo_alerta, ativo)
        VALUES (?, 'SLACK', 1440, 'EXECUCAO_ETL', ?)
        ON DUPLICATE KEY UPDATE ativo = ?
    `, [idUsuario, valor, valor]);
}

module.exports = { usuarioAtivo, buscar, salvar };