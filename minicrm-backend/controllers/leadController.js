const Lead = require('../models/Lead');

const createLead = async (req, res) => {
  const { name, email, phone, status, assignedTo, company } = req.body;

  if (!name || !email || !phone || !assignedTo || !company) {
    return res.status(400).json({ message: 'Name, email, phone, assignedTo and company are required' });
  }

  const lead = await Lead.create({ name, email, phone, status, assignedTo, company });
  res.status(201).json(lead);
};

const SORTABLE_FIELDS = ['name', 'email', 'status', 'createdAt'];

const getLeads = async (req, res) => {
  const { search = '', status = '', page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

  const query = { isDeleted: false };

  if (req.user.role !== 'admin') {
    query.assignedTo = req.user.id;
  }

  if (status) {
    query.status = status;
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.max(parseInt(limit, 10) || 10, 1);
  const sortField = SORTABLE_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
  const sortDirection = sortOrder === 'asc' ? 1 : -1;

  const [leads, total] = await Promise.all([
    Lead.find(query)
      .populate('assignedTo', 'name')
      .populate('company', 'name')
      .sort({ [sortField]: sortDirection })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Lead.countDocuments(query),
  ]);

  res.json({
    leads,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum),
  });
};

const getLeadById = async (req, res) => {
  const query = { _id: req.params.id, isDeleted: false };
  if (req.user.role !== 'admin') {
    query.assignedTo = req.user.id;
  }

  const lead = await Lead.findOne(query)
    .populate('assignedTo', 'name')
    .populate('company', 'name');

  if (!lead) {
    return res.status(404).json({ message: 'Lead not found' });
  }

  res.json(lead);
};

const updateLead = async (req, res) => {
  const { name, email, phone, status, assignedTo, company } = req.body;

  const lead = await Lead.findOne({ _id: req.params.id, isDeleted: false });
  if (!lead) {
    return res.status(404).json({ message: 'Lead not found' });
  }

  if (name !== undefined) lead.name = name;
  if (email !== undefined) lead.email = email;
  if (phone !== undefined) lead.phone = phone;
  if (status !== undefined) lead.status = status;
  if (assignedTo !== undefined) lead.assignedTo = assignedTo;
  if (company !== undefined) lead.company = company;

  await lead.save();
  res.json(lead);
};

const deleteLead = async (req, res) => {
  const lead = await Lead.findOne({ _id: req.params.id, isDeleted: false });
  if (!lead) {
    return res.status(404).json({ message: 'Lead not found' });
  }

  lead.isDeleted = true;
  await lead.save();
  res.json({ message: 'Lead deleted' });
};

module.exports = { createLead, getLeads, getLeadById, updateLead, deleteLead };
