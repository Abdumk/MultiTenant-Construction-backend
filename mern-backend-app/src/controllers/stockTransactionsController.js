const StockTransaction = require("../models/stockTransaction");
const Project = require("../models/project");
const Inventory = require("../models/inventory");
const Material = require("../models/material");
const notifyLowStock = require("../helpers/notifyLowStock");

// Create stock transaction
exports.create = async (req, res) => {
  const { projectId, materialId, type, quantity, unit, notes } = req.body;
  if (!projectId || !materialId || !type || typeof quantity === "undefined")
    return res.status(400).json({ msg: "Missing fields" });

  const project = await Project.findById(projectId);
  if (!project) return res.status(404).json({ msg: "Project not found" });

  if (
    !["platform_admin", "admin"].includes(req.user.role) &&
    String(req.user.company) !== String(project.company)
  ) {
    return res.status(403).json({ msg: "Forbidden" });
  }

  const txn = new StockTransaction({
    projectId,
    materialId,
    type,
    quantity,
    unit,
    notes,
    issuedById: req.user._id,
    company: project.company,
  });
  await txn.save();

  if (type === "out") {
    const inv = await Inventory.findOne({ projectId, materialId });
    if (inv) {
      inv.quantity = Number(inv.quantity) - Number(quantity);
      await inv.save();
      await notifyLowStock({
        projectId: inv.projectId,
        materialId: inv.materialId,
      });
    }
  } else if (type === "in") {
    let inv = await Inventory.findOne({ projectId, materialId });
    if (!inv) {
      const mat = await Material.findById(materialId);
      inv = new Inventory({
        projectId,
        materialId,
        quantity: Number(quantity),
        minLevel: mat?.defaultMinLevel ?? 50,
        company: project.company,
      });
    } else {
      inv.quantity = Number(inv.quantity) + Number(quantity);
    }
    await inv.save();
  }

  res.status(201).json(txn);
};