const mongoose = require("mongoose");

const MaterialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: String,
    type: String,
    unit: { type: String, required: true },
    defaultMinLevel: { type: Number, default: 50 },
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Material", MaterialSchema);