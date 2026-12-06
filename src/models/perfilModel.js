var database = require("../database/config");
var ADMIN = "SCOREINVEST_ADMIN";

function erroDeRegra(status, mensagem) {
    return Object.assign(new Error(mensagem), { status: status });
}

async function administrador(idUsuario) {
    var usuarios = await database.executar(
        "SELECT u.id FROM userr u JOIN role r ON r.id_role = u.fk_role " +
        "WHERE u.id = ? AND UPPER(TRIM(r.name_role)) = ?", [idUsuario, ADMIN]
    );
    return usuarios.length > 0;
}

async function listar() {
    var linhas = await database.executar(
        "SELECT r.id_role, r.name_role, p.id_permission, p.name_permission FROM role r " +
        "LEFT JOIN role_permissions rp ON rp.id_role_fk = r.id_role " +
        "LEFT JOIN permissions p ON p.id_permission = rp.id_permission_fk " +
        "ORDER BY r.id_role, p.id_permission"
    );
    var perfis = new Map();
    for (var linha of linhas) {
        if (!perfis.has(linha.id_role)) {
            perfis.set(linha.id_role, {
                id: linha.id_role, nome: linha.name_role, permissoes: []
            });
        }
        if (linha.id_permission !== null) {
            perfis.get(linha.id_role).permissoes.push({
                id: linha.id_permission, nome: linha.name_permission
            });
        }
    }
    return Array.from(perfis.values());
}

function listarPermissoes() {
    return database.executar(
        "SELECT id_permission AS id, name_permission AS nome FROM permissions " +
        "ORDER BY name_permission, id_permission"
    );
}

async function bloquearPerfil(query, idPerfil) {
    var perfis = await query(
        "SELECT UPPER(TRIM(name_role)) = ? AS protegido FROM role WHERE id_role = ? FOR UPDATE",
        [ADMIN, idPerfil]
    );
    if (!perfis.length) throw erroDeRegra(404, "Perfil não encontrado");
    if (perfis[0].protegido) throw erroDeRegra(403, "Perfil administrativo protegido");
}

function salvar(idPerfil, nome, permissoes) {
    return database.transacao(async function (query) {
        var nomesReservados = await query("SELECT UPPER(TRIM(?)) = ? AS reservado", [nome, ADMIN]);
        if (nomesReservados[0].reservado) throw erroDeRegra(403, "Nome de perfil reservado");

        if (idPerfil === null) {
            var resultado = await query("INSERT INTO role (name_role) VALUES (?)", [nome]);
            idPerfil = resultado.insertId;
        } else {
            await bloquearPerfil(query, idPerfil);
            await query("UPDATE role SET name_role = ? WHERE id_role = ?", [nome, idPerfil]);
            await query("DELETE FROM role_permissions WHERE id_role_fk = ?", [idPerfil]);
        }

        if (permissoes.length) {
            var registros = await query(
                "SELECT id_permission FROM permissions WHERE id_permission IN (?)", [permissoes]
            );
            if (registros.length !== permissoes.length) {
                throw erroDeRegra(400, "Uma ou mais permissões não existem");
            }
            await query(
                "INSERT INTO role_permissions (id_role_fk, id_permission_fk) VALUES ?",
                [permissoes.map(function (id) { return [idPerfil, id]; })]
            );
        }
        return { id: idPerfil, nome: nome, permissoes: permissoes };
    });
}

function excluir(idPerfil) {
    return database.transacao(async function (query) {
        await bloquearPerfil(query, idPerfil);
        var usuarios = await query("SELECT id FROM userr WHERE fk_role = ? LIMIT 1", [idPerfil]);
        if (usuarios.length) throw erroDeRegra(409, "Perfil vinculado a usuários");
        await query("DELETE FROM role_permissions WHERE id_role_fk = ?", [idPerfil]);
        await query("DELETE FROM role WHERE id_role = ?", [idPerfil]);
    });
}

module.exports = { administrador, listar, listarPermissoes, salvar, excluir };
