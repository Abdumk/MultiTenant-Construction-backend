const Project = require("../models/project");
const User = require("../models/User");
const MaterialRequest = require("../models/materialRequest");

// Create project
exports.create = async (req, res) => {
  let companyId;
  if (req.user.role === "company_admin") {
    companyId = req.user.company?._id || req.user.company;
    if (!companyId) return res.status(400).json({ msg: "No company assigned to user" });
  } else {
    companyId = req.body.companyId || req.body.company;
    if (!companyId) return res.status(400).json({ msg: "companyId is required" });
  }
  req.body.company = companyId;
  delete req.body.companyId;

  const project = await Project.create(req.body);
  await project.populate("company managerId");
  res.status(201).json(project);
};

// Add user to project
exports.addUser = async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ msg: "Project not found" });

  if (String(req.user.company) !== String(project.company)) {
    if (req.user.role === "company_admin") {
      return res.status(403).json({ msg: "Forbidden: cannot manage projects outside your company" });
    }
  }

  const { userId } = req.body;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ msg: "User not found" });

  if (String(user.company) !== String(project.company)) {
    return res.status(400).json({ msg: "User and project must belong to same company" });
  }

  project.members = Array.from(new Set([...(project.members || []), user._id]));
  await project.save();

  user.assignedProjects = Array.from(new Set([...(user.assignedProjects || []), project._id]));
  await user.save();

  await project.populate("members", "name email role");
  res.json(project);
};

// List projects (filtered)
exports.list = async (req, res) => {
  let filter = {};
  const { companyId } = req.query;
  if (["platform_admin", "admin"].includes(req.user.role)) {
    if (!companyId) return res.status(400).json({ msg: "companyId is required for platform_admin" });
    filter.company = companyId;
  } else {
    if (!req.user.company) return res.json([]);
    filter.company = req.user.company;
  }
  const projects = await Project.find(filter)
    .populate("members", "name email role")
    .populate("managerId", "name email")
    .populate("company", "name");
  res.json(projects);
};

// List assigned projects
exports.listAssigned = async (req, res) => {
  let filter = {};
  if (["worker", "engineer", "pm", "storekeeper"].includes(req.user.role)) {
    filter._id = { $in: req.user.assignedProjects };
  } else if (["company_admin"].includes(req.user.role)) {
    filter.company = req.user.company;
  }
  const projects = await Project.find(filter).select("_id name");
  res.json(projects);
};

// Get project by ID
exports.getById = async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate("members", "name email role")
    .populate("company", "name")
    .populate("managerId", "name email");
  if (!project) return res.status(404).json({ msg: "Project not found" });

  if (String(req.user.company) !== String(project.company._id)) {
    if (!["platform_admin", "admin"].includes(req.user.role)) {
      return res.status(403).json({ msg: "Forbidden: project not in your company" });
    }
  }
  res.json(project);
};

// List requests for a project
exports.listRequests = async (req, res) => {
  const { projectId } = req.params;
  const requests = await MaterialRequest.find({ projectId })
    .populate("requestedById", "name email")
    .populate("materials.materialId");
  res.json(requests);
};

// Update project
exports.update = async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id);
  if (!project) return res.status(404).json({ msg: "Project not found" });

  const updateData = { ...req.body };
  if (updateData.companyId) {
    updateData.company = updateData.companyId;
    delete updateData.companyId;
  }

  if (req.user.role === "company_admin") {
    const userCompanyId = req.user.company?._id || req.user.company;
    const projectCompanyId = project.company;
    if (!userCompanyId || !projectCompanyId) {
      return res.status(403).json({ msg: "Company data missing" });
    }
    if (!projectCompanyId.equals(userCompanyId)) {
      return res.status(403).json({ msg: "Forbidden: cannot edit projects outside your company" });
    }
  }

  if (["platform_admin", "admin"].includes(req.user.role)) {
    if (updateData.company) {
      const newCompany = new require("mongoose").Types.ObjectId(updateData.company);
      const currentCompany = project.company;
      if (!currentCompany.equals(newCompany)) {
        return res.status(403).json({ msg: "Changing company is not allowed" });
      }
    }
  }

  delete updateData._id;
  Object.assign(project, updateData);
  await project.save();
  await project.populate("company", "name");
  await project.populate("managerId", "name email");
  res.json(project);
};

// Delete project
exports.delete = async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id);
  if (!project) return res.status(404).json({ msg: "Project not found" });

  if (req.user.role === "company_admin") {
    const userCompanyId = req.user.company?._id || req.user.company;
    const projectCompanyId = project.company;
    if (!userCompanyId || !projectCompanyId) {
      return res.status(403).json({ msg: "Company data missing" });
    }
    if (!projectCompanyId.equals(userCompanyId)) {
      return res.status(403).json({ msg: "Forbidden: cannot delete projects outside your company" });
    }
  }

  await Project.findByIdAndDelete(id);
  await User.updateMany({ assignedProjects: id }, { $pull: { assignedProjects: id } });
  res.json({ msg: "Project deleted successfully" });
};

// List projects by company
exports.byCompany = async (req, res) => {
  const { companyId } = req.params;
  const projects = await Project.find({ company: companyId });
  res.json(projects);
};