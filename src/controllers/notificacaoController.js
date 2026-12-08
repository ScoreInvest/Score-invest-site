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

    try {
        await modelo.salvar(req.idUsuarioNotificacao, req.body.ativo);

        res.json({
            ativo: req.body.ativo,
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