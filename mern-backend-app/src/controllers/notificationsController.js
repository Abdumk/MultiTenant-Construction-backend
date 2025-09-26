const Notification = require("../models/notification");

// List notifications
exports.list = async (req, res) => {
  let filter = {};
  const role = req.user.role;

  if (["platform_admin", "admin"].includes(role) && req.query.all === "true") {
    const all = await Notification.find()
      .sort({ createdAt: -1 })
      .populate("projectId", "name")
      .populate("materialId", "name unit")
      .populate("userId", "name email");
    return res.json(all);
  }

  if (role === "company_admin") {
    filter.company = req.user.company;
  } else if (["storekeeper", "engineer", "pm", "worker"].includes(role)) {
    filter.projectId = { $in: req.user.assignedProjects || [] };
    filter.userId = req.user._id;
  }

  const notes = await Notification.find(filter)
    .sort({ createdAt: -1 })
    .populate("projectId", "name")
    .populate("materialId", "name unit");
  res.json(notes);
};

// Mark notification as read
exports.markRead = async (req, res) => {
  const note = await Notification.findById(req.params.id);
  if (!note) return res.status(404).json({ msg: "Not found" });

  if (
    String(note.userId) !== String(req.user._id) &&
    !["platform_admin", "admin", "company_admin"].includes(req.user.role)
  ) return res.status(403).json({ msg: "Forbidden" });

  note.isRead = true;
  await note.save();
  res.json(note);
};

// Delete notification
exports.delete = async (req, res) => {
  const note = await Notification.findById(req.params.id);
  if (!note) return res.status(404).json({ msg: "Not found" });

  if (
    String(note.userId) !== String(req.user._id) &&
    !["platform_admin", "admin", "company_admin"].includes(req.user.role)
  ) return res.status(403).json({ msg: "Forbidden" });

  await Notification.deleteOne({ _id: note._id });
  res.json({ msg: "Notification deleted" });
};