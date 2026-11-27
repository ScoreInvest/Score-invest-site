var router = require("express").Router();
var empresaController = require("../controllers/empresaController");
router.get("/listar/:idUsuario", empresaController.listar);
router.put("/editar/:idEmpresa", empresaController.editar);
router.delete("/desativar/:idEmpresa", empresaController.desativar);
module.exports = router;
