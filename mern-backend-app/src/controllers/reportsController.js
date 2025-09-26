const MaterialRequest = require("../models/materialRequest");
const Inventory = require("../models/inventory");
const StockTransaction = require("../models/stockTransaction");

// Daily report
exports.daily = async (req, res) => {
  let companyFilter = {};
  if (!["platform_admin", "admin"].includes(req.user.role)) {
    if (!req.user.company)
      return res.status(400).json({ msg: "No company assigned" });
    companyFilter = { company: req.user.company };
  }

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const requests = await MaterialRequest.find({
    ...companyFilter,
    createdAt: { $gte: start, $lte: end },
  }).populate("projectId requestedById materials.materialId");
  const stock = await Inventory.find(companyFilter).populate(
    "projectId materialId"
  );
  const transactions = await StockTransaction.find({
    ...companyFilter,
    createdAt: { $gte: start, $lte: end },
  }).populate("projectId materialId issuedById");

  res.json({
    type: "daily",
    date: start.toDateString(),
    requests,
    stock,
    transactions,
  });
};

// Weekly report
exports.weekly = async (req, res) => {
  let companyFilter = {};
  if (!["platform_admin", "admin"].includes(req.user.role)) {
    if (!req.user.company)
      return res.status(400).json({ msg: "No company assigned" });
    companyFilter = { company: req.user.company };
  }

  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const requests = await MaterialRequest.find({
    ...companyFilter,
    createdAt: { $gte: startOfWeek, $lte: today },
  }).populate("projectId requestedById materials.materialId");
  const stock = await Inventory.find(companyFilter).populate(
    "projectId materialId"
  );
  const transactions = await StockTransaction.find({
    ...companyFilter,
    createdAt: { $gte: startOfWeek, $lte: today },
  }).populate("projectId materialId issuedById");

  res.json({
    type: "weekly",
    start: startOfWeek.toDateString(),
    end: today.toDateString(),
    requests,
    stock,
    transactions,
  });
};