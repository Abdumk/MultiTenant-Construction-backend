const Material = require("../models/material");
const Inventory = require("../models/inventory");

// Create material
exports.create = async (req, res) => {
  const { name, brand, type, unit, defaultMinLevel } = req.body;
  if (!name || !unit) return res.status(400).json({ msg: "name & unit required" });

  const material = new Material({
    name,
    brand,
    type,
    unit,
    defaultMinLevel,
    company: req.params.companyId,
  });
  await material.save();
  res.status(201).json(material);
};

// List materials for company
exports.list = async (req, res) => {
  const materials = await Material.find({ company: req.params.companyId });
  res.json(materials);
};

// List materials for a project (inventory)
exports.listByProject = async (req, res) => {
  const inventory = await Inventory.find({ projectId: req.params.projectId }).populate("materialId");
  res.json(inventory.map((i) => i.materialId));
};

// Update material
exports.update = async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) return res.status(404).json({ msg: "Material not found" });

  if (req.user.role === "company_admin") {
    const userCompanyId = req.user.company?._id || req.user.company;
    if (String(material.company) !== String(userCompanyId))
      return res.status(403).json({ msg: "Forbidden" });
  }

  Object.assign(material, req.body);
  await material.save();
  res.json(material);
};

// Delete material
exports.delete = async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) return res.status(404).json({ msg: "Material not found" });

  if (req.user.role === "company_admin") {
    const userCompanyId = req.user.company?._id || req.user.company;
    if (String(material.company) !== String(userCompanyId))
      return res.status(403).json({ msg: "Forbidden" });
  }

  await material.deleteOne();
  res.json({ msg: "Material deleted" });
};