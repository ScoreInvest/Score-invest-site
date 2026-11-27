var empresaModel = require("../models/empresaModel");
async function verificar(id,res) {
    var usuarios = id ? await empresaModel.buscarUsuarioLogado(id) : [];
    var usuario = usuarios[0];
    if (!usuario || usuario.ativo != 1 || usuario.empresaAtiva != 1 || usuario.perfil != "SCOREINVEST_ADMIN") {
        res.status(403).send("Sem permissão"); return null;
    }
    return usuario;
}
async function listar(req,res) {
    try {
        var usuario = await verificar(req.params.idUsuario,res); if (!usuario) return;
        res.json(await empresaModel.listar(usuario.id_empresa));
    } catch (erro) { console.log(erro); res.status(500).send("Erro ao listar empresa"); }
}
async function editar(req,res) {
    try {
        var usuario = await verificar(req.body.idUsuarioServer,res); if (!usuario) return;
        if (usuario.id_empresa != req.params.idEmpresa) return res.status(403).send("Sem permissão");
        var nome = String(req.body.nomeEmpresaServer || "").trim();
        var cnpj = String(req.body.cnpjServer || "").replace(/\D/g, "");
        if (!nome || nome.length > 100 || cnpj.length != 14) return res.status(400).send("Confira nome e CNPJ");
        cnpj = cnpj.replace(/^(..)(...)(...)(....)(..)$/, "$1.$2.$3/$4-$5");
        if ((await empresaModel.buscarCnpjDeOutraEmpresa(cnpj,usuario.id_empresa)).length) return res.status(409).send("CNPJ já cadastrado");
        await empresaModel.editar(usuario.id_empresa,nome,cnpj);
        res.send("Empresa atualizada!");
    } catch (erro) { console.log(erro); res.status(erro.code === "ER_DUP_ENTRY" ? 409 : 500).send("Erro ao editar empresa"); }
}
async function desativar(req,res) {
    try {
        var usuario = await verificar(req.body.idUsuarioServer,res); if (!usuario) return;
        if (usuario.id_empresa != req.params.idEmpresa || usuario.id_empresa == 1) return res.status(403).send("Empresa protegida ou sem permissão");
        await empresaModel.desativar(usuario.id_empresa);
        res.send("Empresa desativada!");
    } catch (erro) { console.log(erro); res.status(500).send("Erro ao desativar empresa"); }
}
module.exports = { listar,editar,desativar };
