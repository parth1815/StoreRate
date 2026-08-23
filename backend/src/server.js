require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');
const seedAdminIfNeeded = require('./utils/seedAdmin');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');

    // sync() creates tables if they don't exist yet (fine for this assessment project;
    // use proper migrations for production).
    await sequelize.sync();
    console.log('Database synced.');

    await seedAdminIfNeeded();

    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
