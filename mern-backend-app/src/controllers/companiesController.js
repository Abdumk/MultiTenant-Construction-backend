const Company = require("../models/company");
const User = require("../models/User");
const Project = require("../models/project");

// Create company
exports.create = async (req, res) => {
  const { name, address, phone, billingInfo, adminUserId } = req.body;
  if (!name) return res.status(400).json({ msg: "Company name required" });

  const company = new Company({
    name,
    address,
    phone,
    billingInfo,
    createdBy: req.user._id,
  });
  await company.save();

  if (adminUserId) {
    const adminUser = await User.findById(adminUserId);
    if (adminUser) {
      adminUser.company = company._id;
      adminUser.role = "company_admin";
      await adminUser.save();
    }
  }

  res.status(201).json(company);
};

// Get current user's company
exports.getMyCompany = async (req, res) => {
  if (!req.user.company)
    return res.status(404).json({ msg: "User has no company assigned" });
  const c = await Company.findById(req.user.company);
  res.json(c);
};

// Get company by ID
exports.getById = async (req, res) => {
  const { id } = req.params;
  const company = await Company.findById(id);
  if (!company) return res.status(404).json({ msg: "Company not found" });

  if (req.user.role === "company_admin") {
    const userCompanyId = req.user.company?._id || req.user.company;
    if (String(company._id) !== String(userCompanyId)) {
      return res.status(403).json({ msg: "Forbidden: not your company" });
    }
  }
  res.json(company);
};

// Update company
exports.update = async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ msg: "Company not found" });

  const userCompanyId = req.user.company?._id || req.user.company;
  if (
    !["platform_admin", "admin"].includes(req.user.role) &&
    String(company._id) !== String(userCompanyId)
  ) {
    return res.status(403).json({ msg: "Forbidden" });
  }

  Object.assign(company, req.body);
  await company.save();
  res.json(company);
};

// List all companies
exports.list = async (req, res) => {
  const companies = await Company.find();
  res.json(companies);
};

// Delete company
exports.delete = async (req, res) => {
  const { id } = req.params;
  const userCount = await User.countDocuments({ company: id });
  const projectCount = await Project.countDocuments({ company: id });

  if (userCount > 0 || projectCount > 0) {
    return res.status(400).json({
      msg: `Cannot delete company: ${userCount} users and ${projectCount} projects still exist. Please delete them first.`,
    });
  }

  const company = await Company.findByIdAndDelete(id);
  if (!company) return res.status(404).json({ msg: "Company not found" });
  res.json({ msg: "Company deleted successfully" });
};

// Create user in company
exports.createUser = async (req, res) => {
  const { name, email, password, role, projectId } = req.body;
  const { companyId } = req.params;
  const bcrypt = require("bcrypt");
  if (!password || password.length < 6) {
    return res.status(400).json({ msg: "Password must be at least 6 characters" });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = new User({
    name,
    email,
    passwordHash,
    role,
    company: companyId,
    assignedProjects: projectId ? [projectId] : [],
  });
  await user.save();

  if (projectId) {
    const project = await Project.findById(projectId);
    if (project) {
      project.members = [...new Set([...project.members, user._id])];
      await project.save();
    }
  }

  await user.populate("company", "name");
  res.status(201).json(user);
};

// List users for a company
exports.listUsers = async (req, res) => {
  const users = await User.find({ company: req.params.companyId })
    .select("-passwordHash")
    .populate("assignedProjects", "name");
  res.json(users);
};

// List projects for a company
exports.listProjects = async (req, res) => {
  const projects = await Project.find({ company: req.params.companyId });
  res.json(projects);
};