const Task = require('../models/Task');

const createTask = async (req, res) => {
  const { title, lead, assignedTo, dueDate } = req.body;

  if (!title || !lead || !assignedTo || !dueDate) {
    return res.status(400).json({ message: 'Title, lead, assignedTo and dueDate are required' });
  }

  const task = await Task.create({ title, lead, assignedTo, dueDate });
  res.status(201).json(task);
};

const getTasks = async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { assignedTo: req.user.id };

  const tasks = await Task.find(filter)
    .populate('lead', 'name')
    .populate('assignedTo', 'name')
    .sort({ dueDate: 1 });

  res.json(tasks);
};

const updateTaskStatus = async (req, res) => {
  const { status } = req.body;

  if (!['Pending', 'Completed'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const task = await Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  if (task.assignedTo.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Only the assigned user can update this task' });
  }

  task.status = status;
  await task.save();
  res.json(task);
};

module.exports = { createTask, getTasks, updateTaskStatus };
