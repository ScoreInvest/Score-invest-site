var usuarioModel = require("../models/usuarioModel");
var bcrypt = require("bcrypt");

function autenticar(req, res) {
    var email = req.body.emailServer;
    var senha = req.body.senhaServer;

    if (email == undefined || senha == undefined) {
        res.status(400).send("Preencha e-mail e senha!");
        return;
    }

    usuarioModel.autenticar(email)
        .then(function (resultado) {
            if (resultado.length == 0) {
                res.status(403).send("Email e/ou senha inválido(s)");
                return;
            }

            var usuario = resultado[0];

            bcrypt.compare(senha, usuario.senha_hash).then(function (senhaCorreta) {
                if (!senhaCorreta) {
                    res.status(403).send("Email e/ou senha inválido(s)");
                    return;
                }

                if (usuario.ativo == 0) {
                    res.status(403).send("Usuário inativo");
                    return;
                }

                usuarioModel.buscarPermissoes(usuario.id).then(function (resultadoPermissoes) {
                    var permissoes = [];
                    for (var i = 0; i < resultadoPermissoes.length; i++) {
                        permissoes.push(resultadoPermissoes[i].codigo);
                    }

                    res.json({
                        id: usuario.id,
                        nome: usuario.nome,
                        email: usuario.email,
                        empresaId: usuario.empresaId,
                        role: usuario.role,
                        permissoes: permissoes
                    });
                });
            });
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}

function cadastrar(req, res) {
    var nome = req.body.nomeServer;
    var email = req.body.emailServer;
    var senha = req.body.senhaServer;
    var empresa = req.body.empresaServer;

    if (nome == undefined || email == undefined || senha == undefined || empresa == undefined) {
        res.status(400).send("Preencha todos os campos!");
        return;
    }

    usuarioModel.buscarEmpresa(empresa)
        .then(function (resultadoEmpresa) {
            if (resultadoEmpresa.length == 0) {
                res.status(404).send("Empresa não encontrada");
                return;
            }

            var idEmpresa = resultadoEmpresa[0].id_empresa;

            // Guarda só o hash da senha, nunca a senha
            bcrypt.hash(senha, 10).then(function (senhaHash) {
                usuarioModel.cadastrar(nome, email, senhaHash, idEmpresa)
                    .then(function (resultado) {
                        res.json(resultado);
                    });
            });
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}

module.exports = {
    autenticar,
    cadastrar
};