const User = require("../models/User");
const Company = require("../models/company");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  const { name, email, password, role, companyId, assignedProjects = [] } = req.body;
  const exist = await User.findOne({ email });
  if (exist) return res.status(400).json({ msg: "Email already in use" });
  if (!password || password.length < 6)
    return res.status(400).json({ msg: "Password must be 6+ chars" });

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = new User({
    name,
    email,
    passwordHash,
    role,
    company: companyId || null,
    assignedProjects,
  });
  await newUser.save();
  const userObj = newUser.toObject();
  delete userObj.passwordHash;
  res.status(201).json(userObj);
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).populate("company", "name");
  if (!user) return res.status(400).json({ msg: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(400).json({ msg: "Invalid credentials" });

  const payload = {
    id: user._id,
    role: user.role,
    company: user.company ? user.company._id : null,
  };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });

  const userSafe = user.toObject();
  delete userSafe.passwordHash;
  res.json({ token, user: userSafe });
};

exports.me = async (req, res) => {
  const user = req.user.toObject();
  delete user.passwordHash;
  if (req.user.company) {
    const company = await Company.findById(req.user.company).select("-__v");
    user.company = company || null;
  } else {
    user.company = null;
  }
  res.json(user);
};