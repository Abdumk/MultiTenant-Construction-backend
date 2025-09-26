const mongoose = require("mongoose");

const MaterialItemSchema = new mongoose.Schema(
  {
    materialId: { type: mongoose.Schema.Types.ObjectId, ref: "Material", required: true },
    quantity: { type: Number, required: true },
    purpose: String,
  },
  { _id: false }
);

const MaterialRequestSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    requestedById: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    materials: [MaterialItemSchema],
    status: {
      type: String,
      enum: [
        "pending_engineer",
        "pending_pm",
        "pending_storekeeper",
        "approved",
        "rejected",
        "issued",
      ],
      default: "pending_engineer",
    },
    approvals: [
      {
        role: { type: String, enum: ["engineer", "pm", "storekeeper"] },
        approvedById: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        decision: { type: String, enum: ["approved", "rejected"] },
        comment: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
    issuedById: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    issuedAt: Date,
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MaterialRequest", MaterialRequestSchema);