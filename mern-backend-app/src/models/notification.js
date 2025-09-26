const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    materialId: { type: mongoose.Schema.Types.ObjectId, ref: "Material" },
    type: {
      type: String,
      enum: ["low_stock", "request_flow", "daily_report", "weekly_report"],
      required: true,
    },
    title: String,
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", NotificationSchema);