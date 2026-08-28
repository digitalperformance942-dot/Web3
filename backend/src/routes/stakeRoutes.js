const express = require("express");
const { listStakes, getStake, getUserStakes } = require("../controllers/stakeController");

const router = express.Router();

router.get("/", listStakes);
router.get("/user/:wallet", getUserStakes);
router.get("/:stakeId", getStake);

module.exports = router;
