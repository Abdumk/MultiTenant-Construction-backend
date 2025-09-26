const mongoose = require("mongoose");

const InventorySchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    materialId: { type: mongoose.Schema.Types.ObjectId, ref: "Material", required: true },
    quantity: { type: Number, required: true, default: 0 },
    minLevel: { type: Number, default: 50 },
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  },
  { timestamps: true }
);

InventorySchema.index({ projectId: 1, materialId: 1 }, { unique: true });

module.exports = mongoose.model("Inventory", InventorySchema);