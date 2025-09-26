const express = require("express");
const router = express.Router();
const companiesController = require("../controllers/companiesController");
const auth = require("../middleware/auth");
const ensureSameCompany = require("../middleware/ensureSameCompany");

router.post("/", auth(["platform_admin", "admin"]), companiesController.create);
router.get("/me", auth(), companiesController.getMyCompany);
router.get("/:id", auth(["platform_admin", "admin", "company_admin"]), companiesController.getById);
router.put("/:id", auth(["company_admin", "platform_admin", "admin"]), ensureSameCompany("params.id"), companiesController.update);
router.get("/", auth(["platform_admin", "admin"]), companiesController.list);
router.delete("/:id", auth(["platform_admin", "admin"]), companiesController.delete);

router.post("/:companyId/users", auth(["company_admin", "platform_admin", "admin"]), companiesController.createUser);
router.get("/:companyId/users", auth(), ensureSameCompany("params.companyId"), companiesController.listUsers);
router.get("/:companyId/projects", auth(["company_admin", "platform_admin", "admin"]), companiesController.listProjects);

module.exports = router;