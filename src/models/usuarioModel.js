const database = require("../database/config");

function buscarEmpresa(nomeEmpresa) {
    const instrucaoSql = `
        SELECT id_empresa, id_empresa AS id_enterprise
        FROM empresa
        WHERE nome = '${nomeEmpresa}';
    `;

    return database.executar(instrucaoSql);
}

function cadastrar(nome, email, senhaHash, fkEmpresa) {
    const instrucaoSql = `
        INSERT INTO usuario (
            nome,
            senha_hash,
            email,
            id_empresa,
            id_perfil
        )
        VALUES (
            '${nome}',
            '${senhaHash}',
            '${email}',
            ${fkEmpresa},
            (
                SELECT id_perfil
                FROM perfil
                WHERE nome = 'ANALISTA'
            )
        );
    `;

    return database.executar(instrucaoSql);
}

function autenticar(email) {
    const instrucaoSql = `
        SELECT
            u.*,
            u.id_usuario AS id,
            u.nome AS userr_name,
            u.senha_hash AS password_hash,
            u.id_empresa AS fk_empresa,
            u.id_perfil AS fk_role,
            e.nome AS empresa,
            p.nome AS name_role
        FROM usuario u
        JOIN empresa e
            ON u.id_empresa = e.id_empresa
        JOIN perfil p
            ON u.id_perfil = p.id_perfil
        WHERE u.email = '${email}';
    `;

    return database.executar(instrucaoSql);
}

function buscarPermissoes(idUsuario) {
    const id = Number(idUsuario);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return Promise.reject(new Error("ID de usuário inválido."));
    }

    const instrucaoSql = `
        SELECT DISTINCT
            p.codigo AS name_permission
        FROM usuario u
        JOIN perfil_permissao pp
            ON pp.id_perfil = u.id_perfil
        JOIN permissao p
            ON p.id_permissao = pp.id_permissao
        WHERE u.id_usuario = ${id};
    `;

    return database.executar(instrucaoSql);
}

module.exports = {
    autenticar,
    cadastrar,
    buscarEmpresa,
    buscarPermissoes
};