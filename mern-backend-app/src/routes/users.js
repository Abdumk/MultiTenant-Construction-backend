const express = require("express");
const router = express.Router();
const usersController = require("../controllers/usersController");
const auth = require("../middleware/auth");

router.get("/", auth(["platform_admin", "admin"]), usersController.list);
router.get("/:id/assignedProjects", auth(), usersController.getAssignedProjects);
router.put("/:id", auth(["company_admin", "platform_admin", "admin"]), usersController.update);
router.delete("/:id", auth(["company_admin", "platform_admin", "admin"]), usersController.delete);

module.exports = router;