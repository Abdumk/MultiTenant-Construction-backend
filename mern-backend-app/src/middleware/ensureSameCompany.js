const mongoose = require("mongoose");
const asyncHandler = require("./asyncHandler");

module.exports = (companyFieldPath) =>
  asyncHandler(async (req, res, next) => {
    if (["platform_admin", "admin"].includes(req.user.role)) return next();
    const parts = companyFieldPath.split(".");
    let val = req;
    for (const p of parts) {
      val = val[p];
      if (typeof val === "undefined") break;
    }
    const companyId = val;
    if (!companyId) return next();
    if (!mongoose.Types.ObjectId.isValid(companyId))
      return res.status(400).json({ msg: "Invalid company id" });
    if (!req.user.company)
      return res.status(403).json({ msg: "User has no company" });
    if (
      String(req.user.company._id || req.user.company) !== String(companyId)
    ) {
      return res.status(403).json({ msg: "Cross-company access forbidden" });
    }
    next();
  });