var database = require("../database/config");

function buscarUsuarioLogado(idUsuario) {
    var instrucao = "SELECT u.id_usuario, u.ativo, u.id_empresa, " +
        "p.nome AS perfil, e.ativo AS empresaAtiva FROM usuario u " +
        "JOIN perfil p ON p.id_perfil = u.id_perfil " +
        "JOIN empresa e ON e.id_empresa = u.id_empresa " +
        "WHERE u.id_usuario = ?;";
    return database.executar(instrucao, [idUsuario]);
}

function buscarEmpresa(idEmpresa) {
    return database.executar("SELECT id_empresa, ativo FROM empresa WHERE id_empresa = ?;", [idEmpresa]);
}

function buscarEmail(email) {
    return database.executar("SELECT id_usuario FROM usuario WHERE email = ?;", [email]);
}

function buscarEmailDeOutro(email, idFuncionario) {
    var instrucao = "SELECT id_usuario FROM usuario WHERE email = ? AND id_usuario <> ?;";
    return database.executar(instrucao, [email, idFuncionario]);
}

function cadastrar(nome, email, senhaHash, idEmpresa, perfil) {
    var instrucao = "INSERT INTO usuario (nome, email, senha_hash, id_empresa, id_perfil) " +
        "VALUES (?, ?, ?, ?, (SELECT id_perfil FROM perfil WHERE nome = ?));";
    return database.executar(instrucao, [nome, email, senhaHash, idEmpresa, perfil]);
}

function listar(idEmpresa, master) {
    var instrucao = "SELECT u.id_usuario, u.nome, u.email, u.ativo, p.nome AS perfil " +
        "FROM usuario u JOIN perfil p ON p.id_perfil = u.id_perfil " +
        "WHERE u.id_empresa = ? AND (p.nome = 'ANALISTA' OR (? = 1 AND p.nome = 'ADMIN')) " +
        "ORDER BY u.nome;";
    return database.executar(instrucao, [idEmpresa, master ? 1 : 0]);
}

function buscarFuncionario(idFuncionario, logado) {
    var master = logado.perfil === "SCOREINVEST_ADMIN";
    var instrucao = "SELECT u.id_usuario, u.id_empresa, p.nome AS perfil, e.ativo AS empresaAtiva " +
        "FROM usuario u JOIN perfil p ON p.id_perfil = u.id_perfil " +
        "JOIN empresa e ON e.id_empresa = u.id_empresa " +
        "WHERE u.id_usuario = ? AND u.id_empresa = ? " +
        "AND (p.nome = 'ANALISTA' OR (? = 1 AND p.nome = 'ADMIN'));";
    return database.executar(instrucao, [idFuncionario, logado.id_empresa, master ? 1 : 0]);
}

function editar(idFuncionario, nome, email) {
    return database.executar("UPDATE usuario SET nome = ?, email = ? WHERE id_usuario = ?;", [nome, email, idFuncionario]);
}

function mudarStatus(idFuncionario, ativo) {
    return database.executar("UPDATE usuario SET ativo = ? WHERE id_usuario = ?;", [ativo, idFuncionario]);
}

module.exports = {
    buscarUsuarioLogado,
    buscarEmpresa,
    buscarEmail,
    buscarEmailDeOutro,
    cadastrar,
    listar,
    buscarFuncionario,
    editar,
    mudarStatus
};
