const Company = require('../models/Company');
const Lead = require('../models/Lead');

const createCompany = async (req, res) => {
  const { name, industry, location } = req.body;

  if (!name || !industry || !location) {
    return res.status(400).json({ message: 'Name, industry and location are required' });
  }

  const company = await Company.create({ name, industry, location });
  res.status(201).json(company);
};

const getCompanies = async (req, res) => {
  const companies = await Company.find().sort({ createdAt: -1 });
  res.json(companies);
};

const getCompanyById = async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    return res.status(404).json({ message: 'Company not found' });
  }

  const leadQuery = { company: company._id, isDeleted: false };
  if (req.user.role !== 'admin') {
    leadQuery.assignedTo = req.user.id;
  }

  const leads = await Lead.find(leadQuery)
    .populate('assignedTo', 'name')
    .sort({ createdAt: -1 });

  res.json({ company, leads });
};

module.exports = { createCompany, getCompanies, getCompanyById };
