var crypto = require("crypto");
var chave = crypto.randomBytes(32);

function assinar(dados) {
    return crypto.createHmac("sha256", chave).update(dados).digest();
}

function emitir(idUsuario) {
    var dados = idUsuario + "." + (Date.now() + 3600000);
    return dados + "." + assinar(dados).toString("hex");
}

function identificar(autorizacao) {
    var partes = /^Bearer ([1-9][0-9]*)\.([0-9]{13})\.([0-9a-f]{64})$/i.exec(autorizacao || "");
    if (!partes || Number(partes[2]) <= Date.now()) return null;
    var esperado = assinar(partes[1] + "." + partes[2]);
    if (!crypto.timingSafeEqual(esperado, Buffer.from(partes[3], "hex"))) return null;
    return Number(partes[1]);
}

module.exports = { emitir, identificar };
