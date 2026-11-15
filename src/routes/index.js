const express = require("express");
const router = express.Router();

router.get("/", function (req, res) {
    res.redirect("/index/index.html");
});

module.exports = router;