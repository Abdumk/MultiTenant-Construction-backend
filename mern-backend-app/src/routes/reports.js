const express = require("express");
const router = express.Router();
const reportsController = require("../controllers/reportsController");
const auth = require("../middleware/auth");

router.get("/daily", auth(), reportsController.daily);
router.get("/weekly", auth(), reportsController.weekly);

module.exports = router;