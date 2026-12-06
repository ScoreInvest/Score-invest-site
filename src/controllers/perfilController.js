var perfilModel = require("../models/perfilModel");
var tokenAcesso = require("../autenticacao/tokenAcesso");

function idValido(id) {
    return Number.isInteger(id) && id > 0 && id <= 2147483647;
}

function responderErro(res, erro) {
    if (erro.status) return res.status(erro.status).send(erro.message);
    if (erro.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).send("Perfil vinculado a usuários");
    }
    if (erro.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(409).send("As permissões disponíveis foram alteradas");
    }
    console.error(erro);
    return res.status(500).send("Erro ao processar perfis");
}

async function verificarAdministrador(req, res, next) {
    try {
        var idUsuario = tokenAcesso.identificar(req.get("Authorization"));
        if (!idValido(idUsuario)) return res.status(401).send("Autenticação necessária");
        if (!await perfilModel.administrador(idUsuario)) {
            return res.status(403).send("Sem permissão");
        }
        next();
    } catch (erro) {
        responderErro(res, erro);
    }
}

async function listar(req, res) {
    try {
        res.json(await perfilModel.listar());
    } catch (erro) {
        responderErro(res, erro);
    }
}

async function listarPermissoes(req, res) {
    try {
        res.json(await perfilModel.listarPermissoes());
    } catch (erro) {
        responderErro(res, erro);
    }
}

async function salvar(req, res) {
    var idPerfil = req.params.idPerfil === undefined ? null : Number(req.params.idPerfil);
    if (idPerfil !== null && !idValido(idPerfil)) return res.status(400).send("Perfil inválido");

    var corpo = req.body || {};
    var nome = typeof corpo.nome === "string" ? corpo.nome.trim() : "";
    var permissoes = corpo.permissoes;
    if (!nome || nome.length > 50 || !Array.isArray(permissoes) || !permissoes.every(idValido)) {
        return res.status(400).send("Informe um nome e uma lista de IDs de permissões");
    }

    try {
        var perfil = await perfilModel.salvar(idPerfil, nome, Array.from(new Set(permissoes)));
        res.status(idPerfil === null ? 201 : 200).json(perfil);
    } catch (erro) {
        responderErro(res, erro);
    }
}

async function excluir(req, res) {
    var idPerfil = Number(req.params.idPerfil);
    if (!idValido(idPerfil)) return res.status(400).send("Perfil inválido");
    try {
        await perfilModel.excluir(idPerfil);
        res.status(204).end();
    } catch (erro) {
        responderErro(res, erro);
    }
}

module.exports = { verificarAdministrador, listar, listarPermissoes, salvar, excluir };
