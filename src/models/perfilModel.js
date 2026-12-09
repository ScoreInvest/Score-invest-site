
var database = require("../database/config");
var ADMIN = "SCOREINVEST_ADMIN";
var PERFIS_PROTEGIDOS = ["SCOREINVEST_ADMIN", "ADMIN", "ANALISTA"];

function erroDeRegra(status, mensagem) {
    return Object.assign(new Error(mensagem), { status: status });
}

async function administrador(idUsuario) {
    var usuarios = await database.executar(
        "SELECT u.id_usuario FROM usuario u " +
        "JOIN perfil p ON p.id_perfil = u.id_perfil " +
        "JOIN empresa e ON e.id_empresa = u.id_empresa " +
        "WHERE u.id_usuario = ? " +
        "AND UPPER(TRIM(p.nome)) = ? " +
        "AND u.ativo = 1 AND e.ativo = 1",
        [idUsuario, ADMIN]
    );

    return usuarios.length > 0;
}

async function listar() {
    var linhas = await database.executar(
        "SELECT p.id_perfil, p.nome AS nome_perfil, " +
        "pe.id_permissao, pe.codigo " +
        "FROM perfil p " +
        "LEFT JOIN perfil_permissao pp ON pp.id_perfil = p.id_perfil " +
        "LEFT JOIN permissao pe ON pe.id_permissao = pp.id_permissao " +
        "ORDER BY p.id_perfil, pe.id_permissao"
    );

    var perfis = new Map();

    for (var linha of linhas) {
        if (!perfis.has(linha.id_perfil)) {
            perfis.set(linha.id_perfil, {
                id: linha.id_perfil,
                nome: linha.nome_perfil,
                permissoes: []
            });
        }

        if (linha.id_permissao !== null) {
            perfis.get(linha.id_perfil).permissoes.push({
                id: linha.id_permissao,
                nome: linha.codigo
            });
        }
    }

    return Array.from(perfis.values());
}

function listarPermissoes() {
    return database.executar(
        "SELECT id_permissao AS id, codigo AS nome " +
        "FROM permissao ORDER BY codigo, id_permissao"
    );
}

async function bloquearPerfil(query, idPerfil) {
    var perfis = await query(
        "SELECT nome FROM perfil WHERE id_perfil = ? FOR UPDATE",
        [idPerfil]
    );

    if (!perfis.length) {
        throw erroDeRegra(404, "Perfil não encontrado");
    }

    if (PERFIS_PROTEGIDOS.includes(perfis[0].nome.trim().toUpperCase())) {
        throw erroDeRegra(403, "Perfil essencial do sistema protegido");
    }
}

function salvar(idPerfil, nome, permissoes) {
    return database.transacao(async function (query) {

        if (PERFIS_PROTEGIDOS.includes(nome.trim().toUpperCase())) {
            throw erroDeRegra(403, "Nome de perfil reservado");
        }

        var duplicados = await query(
            "SELECT id_perfil FROM perfil WHERE nome = ? " +
            "AND (? IS NULL OR id_perfil <> ?)",
            [nome, idPerfil, idPerfil]
        );

        if (duplicados.length) {
            throw erroDeRegra(409, "Já existe um perfil com esse nome");
        }

        if (idPerfil === null) {
            var resultado = await query(
                "INSERT INTO perfil (nome) VALUES (?)",
                [nome]
            );

            idPerfil = resultado.insertId;

        } else {
            await bloquearPerfil(query, idPerfil);

            await query(
                "UPDATE perfil SET nome = ? WHERE id_perfil = ?",
                [nome, idPerfil]
            );

            await query(
                "DELETE FROM perfil_permissao WHERE id_perfil = ?",
                [idPerfil]
            );
        }

        if (permissoes.length) {
            var registros = await query(
                "SELECT id_permissao FROM permissao WHERE id_permissao IN (?)",
                [permissoes]
            );

            if (registros.length !== permissoes.length) {
                throw erroDeRegra(400, "Uma ou mais permissões não existem");
            }

            await query(
                "INSERT INTO perfil_permissao (id_perfil, id_permissao) VALUES ?",
                [permissoes.map(function (id) {
                    return [idPerfil, id];
                })]
            );
        }

        return {
            id: idPerfil,
            nome: nome,
            permissoes: permissoes
        };
    });
}

function excluir(idPerfil) {
    return database.transacao(async function (query) {

        await bloquearPerfil(query, idPerfil);

        var usuarios = await query(
            "SELECT id_usuario FROM usuario WHERE id_perfil = ? LIMIT 1",
            [idPerfil]
        );

        if (usuarios.length) {
            throw erroDeRegra(409, "Perfil vinculado a usuários");
        }

        await query(
            "DELETE FROM perfil_permissao WHERE id_perfil = ?",
            [idPerfil]
        );

        await query(
            "DELETE FROM perfil WHERE id_perfil = ?",
            [idPerfil]
        );
    });
}

module.exports = {
    administrador,
    listar,
    listarPermissoes,
    salvar,
    excluir
};
