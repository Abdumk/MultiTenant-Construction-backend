const express = require("express");
const router = express.Router();
const stockTransactionsController = require("../controllers/stockTransactionsController");
const auth = require("../middleware/auth");

router.post("/", auth(["storekeeper", "company_admin", "platform_admin", "admin"]), stockTransactionsController.create);

module.exports = router;