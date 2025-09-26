const express = require("express");
const router = express.Router();
const materialsController = require("../controllers/materialsController");
const auth = require("../middleware/auth");
const ensureSameCompany = require("../middleware/ensureSameCompany");

router.post("/companies/:companyId/materials", auth(["company_admin", "platform_admin", "admin", "storekeeper"]), ensureSameCompany("params.companyId"), materialsController.create);
router.get("/companies/:companyId/materials", auth(), ensureSameCompany("params.companyId"), materialsController.list);
router.get("/projects/:projectId/materials", auth(), materialsController.listByProject);
router.put("/:id", auth(["company_admin", "platform_admin", "admin", "storekeeper"]), materialsController.update);
router.delete("/:id", auth(["company_admin", "platform_admin", "admin", "storekeeper"]), materialsController.delete);

module.exports = router;