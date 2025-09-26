const jwt = require("jsonwebtoken");
const User = require("../models/User");

const roleMatches = (userRole, allowedRoles) => {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  const normalized = userRole === "admin" ? "platform_admin" : userRole;
  return allowedRoles.includes(normalized);
};

const asyncHandler = require("./asyncHandler");

module.exports = (roles = []) =>
  asyncHandler(async (req, res, next) => {
    const raw = req.headers.authorization;
    if (!raw) return res.status(401).json({ msg: "No token" });
    const token = raw.split(" ")[1];
    if (!token) return res.status(401).json({ msg: "No token" });
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ msg: "Invalid token" });
    }
    const user = await User.findById(decoded.id).populate("company", "name");
    if (!user) return res.status(401).json({ msg: "User not found" });
    if (!roleMatches(user.role, roles)) {
      return res.status(403).json({ msg: "Access denied (role)" });
    }
    req.user = user;
    next();
  });