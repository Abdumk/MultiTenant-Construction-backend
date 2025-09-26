const MaterialRequest = require("../models/materialRequest");
const Project = require("../models/project");
const User = require("../models/User");
const Inventory = require("../models/inventory");
const StockTransaction = require("../models/stockTransaction");
const Notification = require("../models/notification");
const notifyLowStock = require("../helpers/notifyLowStock");

// Create material request
exports.create = async (req, res) => {
  const { projectId, materials } = req.body;
  if (!projectId || !Array.isArray(materials) || materials.length === 0) {
    return res.status(400).json({ msg: "Missing fields" });
  }

  const project = await Project.findById(projectId);
  if (!project) return res.status(404).json({ msg: "Project not found" });

  const userRole = req.user.role;
  const userCompany = req.user.company;

  if (userRole === "worker" || userRole === "engineer") {
    const isAssigned = req.user.assignedProjects
      ?.map((id) => String(id))
      .includes(String(project._id));
    const userCompanyId = req.user.company?._id || req.user.company;
    if (String(project.company) !== String(userCompanyId) || !isAssigned) {
      return res.status(403).json({
        msg: "Forbidden: Not allowed to request for this project",
      });
    }
  }

  if (userRole === "company_admin") {
    if (String(project.company) !== String(userCompany)) {
      return res.status(403).json({ msg: "Forbidden: Project not in your company" });
    }
  }

  let initialStatus;
  if (userRole === "worker") initialStatus = "pending_engineer";
  else if (userRole === "engineer") initialStatus = "pending_pm";
  else if (userRole === "pm") initialStatus = "pending_storekeeper";
  else initialStatus = "pending_storekeeper";

  const mr = new MaterialRequest({
    projectId,
    requestedById: req.user._id,
    materials,
    status: initialStatus,
    company: project.company,
  });
  await mr.save();

  const nextRole =
    initialStatus === "pending_engineer"
      ? "engineer"
      : initialStatus === "pending_pm"
      ? "pm"
      : "storekeeper";

  const recipients = await User.find({
    role: nextRole,
    assignedProjects: project._id,
    company: project.company,
  });

  for (const u of recipients) {
    await new Notification({
      userId: u._id,
      company: project.company,
      projectId: project._id,
      type: "request_flow",
      title: "New Material Request",
      message: `A request requires your approval for project ${project.name}`,
    }).save();
  }

  res.status(201).json(mr);
};

// List material requests
exports.list = async (req, res) => {
  let filter = {};
  if (!["platform_admin", "admin", "company_admin"].includes(req.user.role)) {
    filter.company = req.user.company;
    if (req.user.role === "worker") filter.requestedById = req.user._id;
  }
  const reqs = await MaterialRequest.find(filter)
    .populate("projectId")
    .populate("materials.materialId")
    .populate("requestedById", "name email")
    .populate("approvals.approvedById", "name role");
  res.json(reqs);
};

// Approve/reject material request
exports.approve = async (req, res) => {
  const { decision, comment } = req.body;
  if (!["approved", "rejected"].includes(decision)) {
    return res.status(400).json({ msg: "Invalid decision" });
  }

  const mr = await MaterialRequest.findById(req.params.id).populate(
    "projectId materials.materialId"
  );
  if (!mr) return res.status(404).json({ msg: "Material request not found" });

  const role = req.user.role;
  const projectIdStr = String(mr.projectId._id);
  const isAssigned =
    req.user.assignedProjects?.map((id) => String(id)).includes(projectIdStr) ||
    ["platform_admin", "admin", "company_admin"].includes(role);

  if (!isAssigned) return res.status(403).json({ msg: "Forbidden" });

  mr.approvals.push({
    role,
    approvedById: req.user._id,
    decision,
    comment: comment || "",
    timestamp: new Date(),
  });

  if (decision === "rejected") {
    mr.status = "rejected";
  } else if (role === "engineer") {
    mr.status = "pending_pm";
  } else if (role === "pm") {
    mr.status = "pending_storekeeper";
  } else {
    mr.status = "approved";
  }

  await mr.save();

  if (
    decision === "approved" &&
    ["storekeeper", "company_admin", "platform_admin", "admin"].includes(role)
  ) {
    for (const item of mr.materials) {
      const quantity = Number(item.quantity || 0);
      if (quantity <= 0) continue;

      const inv = await Inventory.findOneAndUpdate(
        { projectId: mr.projectId._id, materialId: item.materialId._id },
        { $inc: { quantity: -quantity } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

      await new StockTransaction({
        projectId: mr.projectId._id,
        materialId: item.materialId._id,
        type: "out",
        quantity,
        issuedById: req.user._id,
        requestId: mr._id,
        notes: "Approved material request",
        company: mr.company,
      }).save();

      await notifyLowStock({
        projectId: inv.projectId,
        materialId: inv.materialId,
      });
    }
  }

  res.json(mr);
};

// Delete material request
exports.delete = async (req, res) => {
  const mr = await MaterialRequest.findById(req.params.id);
  if (!mr) return res.status(404).json({ msg: "Request not found" });

  if (
    req.user.role === "company_admin" &&
    String(req.user.company?._id || req.user.company) !== String(mr.company)
  ) {
    return res.status(403).json({ msg: "Forbidden: not your company" });
  }

  await MaterialRequest.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted successfully" });
};

// Storekeeper approve (deduct inventory)
exports.storekeeperApprove = async (req, res) => {
  const request = await MaterialRequest.findById(req.params.id).populate("materials.materialId");
  if (!request) return res.status(404).json({ msg: "Request not found" });

  if (req.user.role === "storekeeper") {
    for (const item of request.materials) {
      const inv = await Inventory.findOne({
        projectId: request.projectId,
        materialId: item.materialId._id,
      });

      if (!inv)
        return res.status(400).json({
          msg: `Inventory not found for material ${item.materialId.name}`,
        });

      inv.quantity -= item.quantity;
      if (inv.quantity < 0) inv.quantity = 0;
      await inv.save();
    }
  }

  request.status = "approved";
  request.approvals.push({
    role: req.user.role,
    decision: "approved",
    comment: req.body.comment || "",
    timestamp: new Date(),
  });

  await request.save();
  res.json({ msg: "Request approved and inventory updated", request });
};