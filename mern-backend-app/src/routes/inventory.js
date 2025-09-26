const express = require("express");
const router = express.Router();
const inventoryController = require("../controllers/inventoryController");
const auth = require("../middleware/auth");

router.post("/", auth(["storekeeper", "company_admin", "platform_admin", "admin"]), inventoryController.createOrUpdate);
router.get("/", auth(), inventoryController.list);
router.put("/:id", auth(["storekeeper", "company_admin", "platform_admin", "admin"]), inventoryController.update);
router.delete("/:id", auth(["storekeeper", "company_admin", "platform_admin", "admin"]), inventoryController.delete);

module.exports = router;