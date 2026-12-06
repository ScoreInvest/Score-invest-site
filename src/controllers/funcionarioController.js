var funcionarioModel = require("../models/funcionarioModel");
var bcrypt = require("bcrypt");


async function verificar(id,res) {
    var usuarios = id ? await funcionarioModel.buscarUsuarioLogado(id) : [];
    var usuario = usuarios[0];
    if (!usuario || usuario.ativo != 1 || usuario.empresaAtiva != 1 || !["ADMIN","SCOREINVEST_ADMIN"].includes(usuario.perfil)) {
        res.status(403).send("Sem permissão para gerenciar funcionários"); return null;
    }
    return usuario;
}
async function cadastrar(req,res) {
    try {
        var logado = await verificar(req.body.idUsuarioServer,res); if (!logado) return;
        var nome=req.body.nomeServer, email=req.body.emailServer, senha=req.body.senhaServer;
        var master=logado.perfil==="SCOREINVEST_ADMIN";
        var idEmpresa=logado.id_empresa;
        var perfil=master?req.body.perfilServer:"ANALISTA";
        if (!nome || !email || typeof senha!=="string" || senha.length<6 || !idEmpresa || !["ADMIN","ANALISTA"].includes(perfil)) return res.status(400).send("Preencha os campos corretamente");
        var empresa=await funcionarioModel.buscarEmpresa(idEmpresa);
        if (!empresa.length || empresa[0].ativo!=1) return res.status(403).send("Empresa indisponível");
        if ((await funcionarioModel.buscarEmail(email)).length) return res.status(409).send("E-mail já cadastrado");
        await funcionarioModel.cadastrar(nome,email,await bcrypt.hash(senha,10),idEmpresa,perfil);
        res.status(201).send("Funcionário cadastrado");
    } catch(erro) { console.log(erro); res.status(500).send("Erro ao cadastrar funcionário"); }
}
async function listar(req,res) {
    try {
        var logado=await verificar(req.params.idUsuario,res); if (!logado) return;
        var master=logado.perfil==="SCOREINVEST_ADMIN";
        var idEmpresa=logado.id_empresa;
        if (!idEmpresa) return res.status(400).send("Selecione uma empresa");
        res.json(await funcionarioModel.listar(idEmpresa,master));
    } catch(erro) { console.log(erro); res.status(500).send("Erro ao listar funcionários"); }
}
async function editar(req,res) {
    try {
        var logado=await verificar(req.body.idUsuarioServer,res); if (!logado) return;
        var id=req.params.idFuncionario, nome=req.body.nomeServer, email=req.body.emailServer;
        if (!nome || !email) return res.status(400).send("Preencha todos os campos");
        var alvo=await funcionarioModel.buscarFuncionario(id,logado);
        if (!alvo.length || alvo[0].empresaAtiva!=1) return res.status(404).send("Funcionário indisponível");
        if ((await funcionarioModel.buscarEmailDeOutro(email,id)).length) return res.status(409).send("E-mail já cadastrado");
        await funcionarioModel.editar(id,nome,email); res.send("Funcionário atualizado");
    } catch(erro) { console.log(erro); res.status(500).send("Erro ao editar funcionário"); }
}
async function mudarStatus(req,res,ativo) {
    try {
        var logado=await verificar(req.body.idUsuarioServer,res); if (!logado) return;
        var id=req.params.idFuncionario;
        var alvo=await funcionarioModel.buscarFuncionario(id,logado);
        if (!alvo.length || alvo[0].empresaAtiva!=1) return res.status(404).send("Funcionário indisponível");
        await funcionarioModel.mudarStatus(id,ativo); res.send(ativo?"Funcionário reativado":"Funcionário desativado");
    } catch(erro) { console.log(erro); res.status(500).send("Erro ao alterar status"); }
}
function desativar(req,res) { return mudarStatus(req,res,0); }
function reativar(req,res) { return mudarStatus(req,res,1); }
module.exports={cadastrar,listar,editar,desativar,reativar};
