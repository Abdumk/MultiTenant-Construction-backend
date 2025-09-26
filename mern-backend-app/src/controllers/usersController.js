const User = require("../models/User");

// List all users
exports.list = async (req, res) => {
  const users = await User.find()
    .select("-passwordHash")
    .populate("assignedProjects", "name")
    .populate("company", "name");
  res.json(users);
};

// Get assigned projects for a user
exports.getAssignedProjects = async (req, res) => {
  const user = await User.findById(req.params.id).populate("assignedProjects");
  if (!user) return res.status(404).json({ msg: "User not found" });
  res.json(user.assignedProjects);
};

// Update user
exports.update = async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ msg: "User not found" });

  if (req.user.role === "company_admin") {
    if (!req.user.company)
      return res.status(403).json({ msg: "You are not assigned to a company" });
    if (!target.company)
      return res.status(403).json({ msg: "Target user has no company assigned" });
    const userCompanyId = req.user.company?._id || req.user.company;
    if (String(target.company) !== String(userCompanyId)) {
      return res.status(403).json({ msg: "Cannot edit user from another company" });
    }
  }

  if (req.body.password) {
    const bcrypt = require("bcrypt");
    target.passwordHash = await bcrypt.hash(req.body.password, 10);
  }
  if (req.body.name) target.name = req.body.name;
  if (req.body.role) target.role = req.body.role;
  if (req.body.projectId) target.assignedProjects = [req.body.projectId];

  await target.save();
  await target.populate("assignedProjects", "name");
  const out = target.toObject();
  delete out.passwordHash;
  res.json(out);
};

// Delete user
exports.delete = async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ msg: "User not found" });

  if (req.user.role === "company_admin") {
    if (!req.user.company)
      return res.status(403).json({ msg: "You are not assigned to a company" });
    if (!target.company)
      return res.status(403).json({ msg: "Target user has no company assigned" });
    const userCompanyId = req.user.company?._id || req.user.company;
    if (String(target.company) !== String(userCompanyId)) {
      return res.status(403).json({ msg: "Cannot delete user from another company" });
    }
  }

  if (target.role === "platform_admin") {
    return res.status(403).json({ msg: "Cannot delete a platform admin" });
  }
  if (String(target._id) === String(req.user._id)) {
    return res.status(403).json({ msg: "Cannot delete yourself" });
  }

  await User.findByIdAndDelete(req.params.id);
  res.json({ msg: "User deleted successfully" });
};