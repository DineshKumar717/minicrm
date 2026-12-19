const Lead = require('../models/Lead');
const Task = require('../models/Task');

const getStats = async (req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const isAdmin = req.user.role === 'admin';
  const leadScope = isAdmin ? {} : { assignedTo: req.user.id };
  const taskScope = isAdmin ? {} : { assignedTo: req.user.id };

  const [totalLeads, qualifiedLeads, tasksDueToday, completedTasks] = await Promise.all([
    Lead.countDocuments({ isDeleted: false, ...leadScope }),
    Lead.countDocuments({ isDeleted: false, status: 'Qualified', ...leadScope }),
    Task.countDocuments({ dueDate: { $gte: startOfDay, $lte: endOfDay }, ...taskScope }),
    Task.countDocuments({ status: 'Completed', ...taskScope }),
  ]);

  res.json({ totalLeads, qualifiedLeads, tasksDueToday, completedTasks });
};

module.exports = { getStats };
