
var database = require("../database/config");

function buscarUsuarioLogado(idUsuario) {
    var instrucao = "SELECT u.id_usuario, u.ativo, u.id_empresa, " +
        "e.ativo AS empresaAtiva, p.nome AS perfil " +
        "FROM usuario u " +
        "JOIN empresa e ON u.id_empresa = e.id_empresa " +
        "JOIN perfil p ON u.id_perfil = p.id_perfil " +
        "WHERE u.id_usuario = ?;";

    return database.executar(instrucao, [idUsuario]);
}

function buscarCnpjDeOutraEmpresa(cnpj, idEmpresa) {
    var instrucao = "SELECT id_empresa FROM empresa " +
        "WHERE REPLACE(REPLACE(REPLACE(cnpj, '.', ''), '/', ''), '-', '') = ? " +
        "AND id_empresa <> ?;";

    return database.executar(instrucao, [
        cnpj.replace(/\D/g, ""),
        idEmpresa
    ]);
}

function listar(idEmpresa) {
    var instrucao = "SELECT id_empresa, nome, cnpj, ativo " +
        "FROM empresa WHERE id_empresa = ?;";

    return database.executar(instrucao, [idEmpresa]);
}

function editar(idEmpresa, nome, cnpj) {
    var instrucao = "UPDATE empresa SET nome = ?, cnpj = ? " +
        "WHERE id_empresa = ?;";

    return database.executar(instrucao, [nome, cnpj, idEmpresa]);
}

function desativar(idEmpresa) {
    var instrucao = "UPDATE empresa SET ativo = 0 " +
        "WHERE id_empresa = ?;";

    return database.executar(instrucao, [idEmpresa]);
}

module.exports = {
    buscarUsuarioLogado,
    buscarCnpjDeOutraEmpresa,
    listar,
    editar,
    desativar
};
