const User = require('../models/user');

const seedUsers = [
  {
    name: 'Member Shop',
    email: 'member@shop.local',
    password: '$2b$10$3z4cbs0lVkAZBzwI8/vqCes70otxwRrTS5iq2/toskiN/SHRnTKf6', // 123456
    role: 'User'
  },
  {
    name: 'Seller Account',
    email: 'seller@shop.local',
    password: '$2b$10$3z4cbs0lVkAZBzwI8/vqCes70otxwRrTS5iq2/toskiN/SHRnTKf6', // 123456
    role: 'Shop'
  },
  {
    name: 'Admin Account',
    email: 'admin@shop.local',
    password: '$2b$10$3z4cbs0lVkAZBzwI8/vqCes70otxwRrTS5iq2/toskiN/SHRnTKf6', // 123456
    role: 'Admin'
  },
  {
    name: 'Shop Manager',
    email: 'shop@shop.local',
    password: '$2b$10$3z4cbs0lVkAZBzwI8/vqCes70otxwRrTS5iq2/toskiN/SHRnTKf6', // 123456
    role: 'Shop'
  },
  {
    name: 'Thành viên Test 1',
    email: 'user1@shop.local',
    password: '$2b$10$3z4cbs0lVkAZBzwI8/vqCes70otxwRrTS5iq2/toskiN/SHRnTKf6', // 123456
    role: 'User'
  },
  {
    name: 'Thành viên Test 2',
    email: 'user2@shop.local',
    password: '$2b$10$3z4cbs0lVkAZBzwI8/vqCes70otxwRrTS5iq2/toskiN/SHRnTKf6', // 123456
    role: 'User'
  }
];

const seedUsersIfEmpty = async () => {
  try {
    for (const user of seedUsers) {
      const exists = await User.findOne({ email: user.email });
      if (!exists) {
        await User.create(user);
      }
    }
  } catch (error) {
    console.error(">>> Error seeding users:", error);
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