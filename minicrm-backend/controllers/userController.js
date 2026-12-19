const User = require('../models/User');

const getUsers = async (req, res) => {
  const users = await User.find().select('name email');
  res.json(users);
};

module.exports = { getUsers };
