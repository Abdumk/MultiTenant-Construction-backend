const Inventory = require("../models/inventory");
const Project = require("../models/project");
const Material = require("../models/material");
const notifyLowStock = require("../helpers/notifyLowStock");

// Add or update inventory
exports.createOrUpdate = async (req, res) => {
  const { projectId, materialId, quantity, minLevel } = req.body;
  if (!projectId || !materialId || typeof quantity === "undefined")
    return res.status(400).json({ msg: "Missing fields" });

  const project = await Project.findById(projectId);
  if (!project) return res.status(404).json({ msg: "Project not found" });

  let userCompanyId = req.user.company?._id || req.user.company;
  const projectCompanyId = project.company;

  if (!["platform_admin", "admin"].includes(req.user.role)) {
    if (
      !userCompanyId ||
      !projectCompanyId ||
      String(userCompanyId) !== String(projectCompanyId)
    ) {
      return res.status(403).json({ msg: "Forbidden" });
    }
  }

  let inv = await Inventory.findOne({ projectId, materialId });
  if (inv) {
    inv.quantity = Number(inv.quantity || 0) + Number(quantity);
    if (typeof minLevel !== "undefined") inv.minLevel = Number(minLevel);
  } else {
    const mat = await Material.findById(materialId);
    const chosenMin =
      typeof minLevel !== "undefined"
        ? Number(minLevel)
        : mat?.defaultMinLevel ?? 50;
    inv = new Inventory({
      projectId,
      materialId,
      quantity: Number(quantity),
      minLevel: chosenMin,
      company: projectCompanyId,
    });
  }
  await inv.save();

  await notifyLowStock({
    projectId: inv.projectId,
    materialId: inv.materialId,
  });

  res.status(201).json(inv);
};

// List inventory
exports.list = async (req, res) => {
  const { companyId, projectId } = req.query;
  let filter = {};

  if (["platform_admin", "admin"].includes(req.user.role)) {
    if (!companyId) {
      return res.status(400).json({
        msg: "companyId query parameter is required for platform_admin",
      });
    }
    filter.company = companyId;
  } else {
    if (!req.user.company) return res.json([]);
    filter.company = req.user.company._id || req.user.company;
  }

  if (projectId) {
    filter.projectId = projectId;
  }

  const inventory = await Inventory.find(filter)
    .populate("projectId", "name")
    .populate("materialId", "name brand type unit");

  res.json(inventory);
};

// Update inventory
exports.update = async (req, res) => {
  const inv = await Inventory.findById(req.params.id);
  if (!inv) return res.status(404).json({ msg: "Inventory not found" });

  if (req.user.role === "company_admin") {
    const userCompanyId = req.user.company?._id || req.user.company;
    if (String(inv.company) !== String(userCompanyId))
      return res.status(403).json({ msg: "Forbidden" });
  }

  if (typeof req.body.quantity !== "undefined")
    inv.quantity = Number(req.body.quantity);
  if (typeof req.body.minLevel !== "undefined")
    inv.minLevel = Number(req.body.minLevel);

  await inv.save();
  res.json(inv);
};

// Delete inventory
exports.delete = async (req, res) => {
  const inv = await Inventory.findById(req.params.id);
  if (!inv) return res.status(404).json({ msg: "Inventory not found" });

  if (req.user.role === "company_admin") {
    const userCompanyId = req.user.company?._id || req.user.company;
    if (String(inv.company) !== String(userCompanyId))
      return res.status(403).json({ msg: "Forbidden" });
  }

  await Inventory.deleteOne({ _id: inv._id });
  res.json({ msg: "Inventory deleted" });
};