var router = require("express").Router();
var perfilController = require("../controllers/perfilController");

router.use(perfilController.verificarAdministrador);
router.get("/listar", perfilController.listar);
router.get("/permissoes", perfilController.listarPermissoes);
router.post("/cadastrar", perfilController.salvar);
router.put("/editar/:idPerfil", perfilController.salvar);
router.delete("/excluir/:idPerfil", perfilController.excluir);

module.exports = router;
