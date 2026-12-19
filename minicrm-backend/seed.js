require('dotenv').config();
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');

const users = [
  { name: 'Dinesh', email: 'dinesh@minicrm.com', password: 'dinesh@123', role: 'admin' },
];

const seed = async () => {
  await connectDB();

  for (const u of users) {
    const existing = await User.findOne({ email: u.email });
    if (existing) {
      if (existing.role !== u.role) {
        existing.role = u.role;
        await existing.save();
        console.log(`Updated role for existing user: ${u.email} -> ${u.role}`);
      } else {
        console.log(`User already exists: ${u.email}`);
      }
      continue;
    }
    const hashedPassword = await bcrypt.hash(u.password, 10);
    await User.create({ name: u.name, email: u.email, password: hashedPassword, role: u.role });
    console.log(`Created user: ${u.email} / ${u.password} (${u.role})`);
  }

  process.exit(0);
};

seed();
