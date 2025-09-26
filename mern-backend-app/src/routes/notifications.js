const express = require("express");
const router = express.Router();
const notificationsController = require("../controllers/notificationsController");
const auth = require("../middleware/auth");

router.get("/", auth(), notificationsController.list);
router.put("/:id/read", auth(), notificationsController.markRead);
router.delete("/:id", auth(), notificationsController.delete);

module.exports = router;