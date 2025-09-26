const express = require("express");
const router = express.Router();
const projectsController = require("../controllers/projectsController");
const auth = require("../middleware/auth");

router.post("/", auth(["company_admin", "platform_admin", "admin"]), projectsController.create);
router.post("/:id/add-user", auth(["company_admin", "platform_admin", "admin"]), projectsController.addUser);
router.get("/", auth(), projectsController.list);
router.get("/assigned", auth(), projectsController.listAssigned);
router.get("/byCompany/:companyId", auth(["company_admin", "platform_admin"]), projectsController.byCompany);
router.get("/:id", auth(), projectsController.getById);
router.get("/:projectId/requests", auth(), projectsController.listRequests);
router.put("/:id", auth(["company_admin", "platform_admin", "admin"]), projectsController.update);
router.delete("/:id", auth(["company_admin", "platform_admin", "admin"]), projectsController.delete);

module.exports = router;