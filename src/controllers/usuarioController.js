var usuarioModel = require("../models/usuarioModel");
var bcrypt = require("bcrypt");
var tokenAcesso = require("../autenticacao/tokenAcesso");

function autenticar(req, res) {
    var corpo = req.body || {};
    var email = corpo.emailServer;
    var senha = corpo.senhaServer;

    if (typeof email !== "string" || !email.trim() || typeof senha !== "string" || !senha) {
        res.status(400).send("Preencha e-mail e senha!");
        return;
    }

    usuarioModel.autenticar(email.trim())
        .then(function (resultado) {
            if (resultado.length !== 1 || !resultado[0].senha_hash) {
                res.status(403).send("Email e/ou senha inválido(s)");
                return;
            }

            var usuario = resultado[0];

            return bcrypt.compare(senha, usuario.senha_hash).then(function (senhaCorreta) {
                if (!senhaCorreta) {
                    res.status(403).send("Email e/ou senha inválido(s)");
                    return;
                }

                if (usuario.ativo == 0) {
                    res.status(403).send("Usuário inativo");
                    return;
                }

                if (usuario.empresaAtiva == 0) {
                    res.status(403).send("Sua empresa está inativa. Entre em contato com o administrador.");
                    return;
                }

                return usuarioModel.buscarPermissoes(usuario.id).then(function (resultadoPermissoes) {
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
                        permissoes: permissoes,
                        tokenAcesso: tokenAcesso.emitir(usuario.id)
                    });
                });
            });
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).send("Erro no servidor ou no banco de dados");
        });
}

async function cadastrar(req, res) {
    var nome = String(req.body.nomeServer || "").trim();
    var empresa = String(req.body.empresaServer || "").trim();
    var email = String(req.body.emailServer || "").trim().toLowerCase();
    var senha = req.body.senhaServer;
    var cnpj = String(req.body.cnpjServer || "").replace(/\D/g, "");

    if (!nome || nome.length > 50 || !empresa || empresa.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100 || typeof senha !== "string" || senha.length < 6 || Buffer.byteLength(senha) > 72 || cnpj.length !== 14) {
        return res.status(400).send("Confira os campos: CNPJ com 14 dígitos e senha com pelo menos 6 caracteres.");
    }

    cnpj = cnpj.replace(/^(..)(...)(...)(....)(..)$/, "$1.$2.$3/$4-$5");

    try {
        var senhaHash = await bcrypt.hash(senha, 10);
        var idEmpresa = await usuarioModel.cadastrarEmpresaMaster(empresa, cnpj, nome, email, senhaHash);

        res.status(201).json({ idEmpresa: idEmpresa });
    } catch (erro) {
        console.log(erro);
        res.status(erro.status || (erro.code === "ER_DUP_ENTRY" ? 409 : 500)).send(erro.status ? erro.message : erro.code === "ER_DUP_ENTRY" ? "CNPJ ou e-mail já cadastrado" : "Erro ao criar conta");
    }
}

module.exports = { autenticar, cadastrar };