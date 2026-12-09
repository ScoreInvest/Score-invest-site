var mysql = require("mysql2");
var fs = require("fs");

var mySqlConfig = {
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,

    serverPublicKey: process.env.DB_SERVER_PUBLIC_KEY_FILE
        ? fs.readFileSync(
            process.env.DB_SERVER_PUBLIC_KEY_FILE,
            "utf8"
        )
        : undefined
};
function conectar() {
    if (!["producao", "desenvolvimento"].includes(process.env.AMBIENTE_PROCESSO)) {
        throw new Error("AMBIENTE NÃO CONFIGURADO EM .env");
    }
    return mysql.createConnection(mySqlConfig).promise();
}
async function executar(instrucao, parametros) {
    var conexao = conectar();
    try {
        var [resultados] = await conexao.query(instrucao, parametros);
        return resultados;
    } finally { await conexao.end(); }
}


async function cadastrarEmpresaMaster(nome, cnpj, nomeMaster, email, senhaHash) {
    var conexao = conectar();
    try {
        await conexao.beginTransaction();
        var [empresas] = await conexao.query("SELECT id_empresa FROM empresa WHERE REPLACE(REPLACE(REPLACE(cnpj,'.',''),'/',''),'-','') = ?", [cnpj.replace(/\D/g, '')]);
        var [usuarios] = await conexao.query("SELECT id_usuario FROM usuario WHERE email = ?", [email]);
        if (empresas.length || usuarios.length) {
            var erro = new Error("CNPJ ou e-mail já cadastrado"); erro.status = 409; throw erro;
        }
        var [empresa] = await conexao.query("INSERT INTO empresa (nome, cnpj) VALUES (?, ?)", [nome, cnpj]);
        await conexao.query("INSERT INTO usuario (nome,email,senha_hash,id_empresa,id_perfil) VALUES (?,?,?,?,1)", [nomeMaster,email,senhaHash,empresa.insertId]);
        await conexao.commit();
        return empresa.insertId;
    } catch (erro) {
        await conexao.rollback(); throw erro;
    } finally { await conexao.end(); }
}
async function transacao(operacao) {
    var conexao = conectar();
    try {
        await conexao.beginTransaction();
        var resultado = await operacao(async function (sql, parametros) {
            var [dados] = await conexao.query(sql, parametros);
            return dados;
        });
        await conexao.commit();
        return resultado;
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        await conexao.end();
    }
}

module.exports = { executar, cadastrarEmpresaMaster, transacao };
