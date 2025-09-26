const express = require("express");
const router = express.Router();
const materialRequestsController = require("../controllers/materialRequestsController");
const auth = require("../middleware/auth");

router.post("/", auth(["worker", "engineer", "pm", "storekeeper", "company_admin", "platform_admin", "admin"]), materialRequestsController.create);
router.get("/", auth(), materialRequestsController.list);
router.post("/:id/approve", auth(["engineer", "pm", "storekeeper", "company_admin", "platform_admin", "admin"]), materialRequestsController.approve);
router.delete("/:id", auth(["platform_admin", "company_admin", "admin"]), materialRequestsController.delete);
router.put("/requests/:id/approve", auth(["storekeeper", "company_admin", "platform_admin", "admin"]), materialRequestsController.storekeeperApprove);

module.exports = router;