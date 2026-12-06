var express = require("express");
var router = express.Router();


var funcionarioController = require("../controllers/funcionarioController");


router.post("/cadastrar", function (req, res) {
    funcionarioController.cadastrar(req, res);
});


router.get("/listar/:idUsuario", function (req, res) {
    funcionarioController.listar(req, res);
});


router.put("/editar/:idFuncionario", function (req, res) {
    funcionarioController.editar(req, res);
});


router.delete("/desativar/:idFuncionario", function (req, res) {
    funcionarioController.desativar(req, res);
});


router.put("/reativar/:idFuncionario", function (req, res) {
    funcionarioController.reativar(req, res);
});

module.exports = router;
