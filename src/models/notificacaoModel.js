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
        SELECT canal, ativo
        FROM configuracao_notificacao
        WHERE id_usuario = ?
          AND tipo_alerta = 'EXECUCAO_ETL'
        ORDER BY id_configuracao DESC
        LIMIT 1
    `, [idUsuario]);

    return {
        canal: dados.length ? dados[0].canal : "",
        ativo: dados.length > 0 && Number(dados[0].ativo) === 1
    };
}

async function salvar(idUsuario, ativo, canal) {
    var valor = ativo ? 1 : 0;

    var existentes = await database.executar(`
        SELECT id_configuracao
        FROM configuracao_notificacao
        WHERE id_usuario = ?
          AND tipo_alerta = 'EXECUCAO_ETL'
        ORDER BY id_configuracao DESC
        LIMIT 1
    `, [idUsuario]);

    if (existentes.length > 0) {
        return database.executar(`
            UPDATE configuracao_notificacao
            SET canal = ?, ativo = ?
            WHERE id_configuracao = ? AND id_usuario = ?
        `, [
            canal,
            valor,
            existentes[0].id_configuracao,
            idUsuario
        ]);
    }

    return database.executar(`
        INSERT INTO configuracao_notificacao
            (id_usuario, canal, intervalo_minutos, tipo_alerta, ativo)
        VALUES (?, ?, 1440, 'EXECUCAO_ETL', ?)
        ON DUPLICATE KEY UPDATE ativo = ?
    `, [idUsuario, canal, valor, valor]);
}

module.exports = { usuarioAtivo, buscar, salvar };