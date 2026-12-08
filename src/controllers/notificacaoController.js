var modelo = require("../models/notificacaoModel");
var token = require("../autenticacao/tokenAcesso");

async function autenticar(req, res, next) {
    try {
        var id = token.identificar(req.get("Authorization"));

        if (!id) {
            return res.status(401).json({
                mensagem: "Entre novamente para configurar as notificações."
            });
        }

        if (!await modelo.usuarioAtivo(id)) {
            return res.status(403).json({
                mensagem: "Usuário ou empresa inativo."
            });
        }

        req.idUsuarioNotificacao = id;
        next();
    } catch (erro) {
        console.error("Erro na autenticação das notificações:", erro.code);

        res.status(500).json({
            mensagem: "Não foi possível consultar as notificações."
        });
    }
}

async function buscar(req, res) {
    try {
        res.json(await modelo.buscar(req.idUsuarioNotificacao));
    } catch (erro) {
        console.error("Erro ao consultar notificações:", erro.code);

        res.status(500).json({
            mensagem: "Não foi possível carregar a configuração."
        });
    }
}

async function salvar(req, res) {
    if (!req.body || typeof req.body.ativo !== "boolean") {
        return res.status(400).json({
            mensagem: "Informe ativo como verdadeiro ou falso."
        });
    }

    var canal = typeof req.body.canal === "string"
        ? req.body.canal.trim()
        : "";

    if (!canal || canal.length > 100 || /[\r\n]/.test(canal)) {
        return res.status(400).json({
            mensagem: "Informe o nome do canal com até 100 caracteres."
        });
    }

    try {
        await modelo.salvar(
            req.idUsuarioNotificacao,
            req.body.ativo,
            canal
        );

        res.json({
            ativo: req.body.ativo,
            canal: canal,
            mensagem: "Configuração salva."
        });
    } catch (erro) {
        console.error("Erro ao salvar notificações:", erro.code);

        res.status(500).json({
            mensagem: "Não foi possível salvar a configuração."
        });
    }
}

module.exports = { autenticar, buscar, salvar };