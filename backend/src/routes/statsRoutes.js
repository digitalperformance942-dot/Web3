const express = require("express");
const { overview, getApy } = require("../controllers/statsController");

const router = express.Router();

router.get("/overview", overview);
router.get("/apy", getApy);

module.exports = router;
