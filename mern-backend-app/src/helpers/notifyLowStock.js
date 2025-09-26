const Inventory = require("../models/inventory");
const Notification = require("../models/notification");
const User = require("../models/User");
const sendEmail = require("./mailer");


const notifyLowStock = async ({
  projectId,
  materialId,
  dedupeWindowMinutes = 120,
}) => {
  try {
    const inv = await Inventory.findOne({ projectId, materialId })
      .populate("projectId", "name company")
      .populate("materialId", "name unit defaultMinLevel");
    if (!inv) return;

    const threshold = inv.minLevel ?? inv.materialId?.defaultMinLevel ?? 50;
    if (inv.quantity >= threshold) return;

    const projectName = inv.projectId?.name || "Project";
    const materialName = inv.materialId?.name || "Material";
    const unit = inv.materialId?.unit || "";
    const message = `${materialName} stock for ${projectName} is below ${threshold} ${unit}. Current stock: ${inv.quantity}.`;

    const companyId = inv.projectId.company;

    const companyAdmins = await User.find({
      company: companyId,
      role: "company_admin",
    });

    const assignedUsers = await User.find({
      assignedProjects: inv.projectId._id,
      role: { $in: ["worker", "engineer", "pm", "storekeeper"] },
    });

    const recipients = [...companyAdmins, ...assignedUsers];

    const since = new Date(Date.now() - dedupeWindowMinutes * 60 * 1000);

    for (const u of recipients) {
      const recent = await Notification.findOne({
        userId: u._id,
        projectId: inv.projectId._id,
        materialId: inv.materialId._id,
        type: "low_stock",
        isRead: false,
        createdAt: { $gte: since },
      });
      if (recent) continue;

      await new Notification({
        userId: u._id,
        company: companyId,
        projectId: inv.projectId._id,
        materialId: inv.materialId._id,
        type: "low_stock",
        title: "Low Stock Alert",
        message,
      }).save();

      if (u.role === "company_admin" || process.env.SEND_NOTIF_EMAILS === "true") {
        await sendEmail(u.email, "Low Stock Alert", `<p>${message}</p>`);
      }
    }
  } catch (err) {
    console.error("notifyLowStock error", err);
  }
};

module.exports = notifyLowStock;