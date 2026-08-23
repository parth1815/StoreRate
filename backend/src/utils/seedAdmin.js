require('dotenv').config();
const bcrypt = require('bcryptjs');
const { User } = require('../models');

// Ensures a default System Administrator account exists, so there's always a way to log in.
async function seedAdminIfNeeded() {
  const email = process.env.ADMIN_EMAIL;
  if (!email) return;

  const existing = await User.findOne({ where: { email } });
  if (existing) return;

  const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
  await User.create({
    name: process.env.ADMIN_NAME,
    email,
    password: hashed,
    address: process.env.ADMIN_ADDRESS,
    role: 'ADMIN',
  });

  console.log(`Seeded default admin account: ${email}`);
}

module.exports = seedAdminIfNeeded;

// Allow running directly: npm run seed
if (require.main === module) {
  const { sequelize } = require('../models');
  sequelize
    .sync()
    .then(seedAdminIfNeeded)
    .then(() => sequelize.close())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
