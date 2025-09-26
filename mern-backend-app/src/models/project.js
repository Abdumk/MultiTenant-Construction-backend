const mongoose = require("mongoose");

const ProjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    startDate: Date,
    status: {
      type: String,
      enum: ["ongoing", "completed"],
      default: "ongoing",
    },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", ProjectSchema);