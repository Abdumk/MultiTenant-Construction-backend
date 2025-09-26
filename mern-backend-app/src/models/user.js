const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: [
        "platform_admin",
        "company_admin",
        "pm",
        "engineer",
        "worker",
        "storekeeper",
        "admin",
      ],
      default: "worker",
    },
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
    assignedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Project" }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);