
var database = require("../database/config");

function buscarEmpresa(nomeEmpresa) {
    var instrucao = "SELECT id_empresa, ativo FROM empresa WHERE nome = ?;";
    return database.executar(instrucao, [nomeEmpresa]);
}

function cadastrar(nome, email, senhaHash, fkEmpresa) {
    var instrucao = "INSERT INTO usuario (nome, email, senha_hash, id_empresa, id_perfil) " +
        "VALUES (?, ?, ?, ?, (SELECT id_perfil FROM perfil WHERE nome = 'ANALISTA'));";

    return database.executar(instrucao, [nome, email, senhaHash, fkEmpresa]);
}

function cadastrarEmpresaMaster(nome, cnpj, nomeMaster, email, senhaHash) {
    return database.cadastrarEmpresaMaster(nome, cnpj, nomeMaster, email, senhaHash);
}

function autenticar(email) {
    var instrucao = "SELECT u.id_usuario AS id, u.nome, u.email, u.senha_hash, u.ativo, " +
        "u.id_empresa AS empresaId, e.nome AS empresa, e.ativo AS empresaAtiva, p.nome AS role " +
        "FROM usuario u " +
        "JOIN empresa e ON u.id_empresa = e.id_empresa " +
        "JOIN perfil p ON u.id_perfil = p.id_perfil " +
        "WHERE u.email = ?;";

    return database.executar(instrucao, [email]);
}

function buscarPermissoes(idUsuario) {
    var instrucao = "SELECT pe.codigo " +
        "FROM usuario u " +
        "JOIN perfil_permissao pp ON pp.id_perfil = u.id_perfil " +
        "JOIN permissao pe ON pe.id_permissao = pp.id_permissao " +
        "WHERE u.id_usuario = ?;";

    return database.executar(instrucao, [idUsuario]);
}

module.exports = {
    buscarEmpresa,
    cadastrar,
    cadastrarEmpresaMaster,
    autenticar,
    buscarPermissoes
};
