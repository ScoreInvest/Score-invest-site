var router = require("express").Router();
var controller = require("../controllers/notificacaoController");

router.use(controller.autenticar);
router.get("/", controller.buscar);
router.put("/", controller.salvar);

module.exports = router;