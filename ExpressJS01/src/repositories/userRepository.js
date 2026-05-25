const User = require('../models/user');

const seedUsers = [
  {
    name: 'Member Shop',
    email: 'member@shop.local',
    password: '$2b$10$3z4cbs0lVkAZBzwI8/vqCes70otxwRrTS5iq2/toskiN/SHRnTKf6',
    role: 'User'
  }
];

const seedUsersIfEmpty = async () => {
  const totalUsers = await User.countDocuments();
  if (totalUsers === 0) {
    try {
      await User.insertMany(seedUsers);
    } catch (error) {
      if (error?.code !== 11000) {
        throw error;
      }
    }
  }
};

const findUserByEmail = async (email) => {
  await seedUsersIfEmpty();
  return User.findOne({ email });
};

const createUser = async ({ name, email, password, role = 'User' }) => {
  await seedUsersIfEmpty();
  return User.create({ name, email, password, role });
};

const getUsers = async () => {
  await seedUsersIfEmpty();
  return User.find({}).select('-password');
};

module.exports = {
  seedUsersIfEmpty,
  findUserByEmail,
  createUser,
  getUsers
};