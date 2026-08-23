require('dotenv').config();
const { Sequelize } = require('sequelize');

// Supabase (and most hosted Postgres providers) give you a single connection string
// and require SSL. Local Postgres doesn't need SSL and is usually configured with
// discrete host/port/user/password values, so both styles are supported here:
//
//   - Set DATABASE_URL to use a connection string (Supabase, Render, etc.)
//   - Or set DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD for a local/plain Postgres
const useConnectionString = !!process.env.DATABASE_URL;

const sequelize = useConnectionString
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: 'postgres',
      logging: false,
      dialectOptions: {
        ssl: {
          require: true,
          // Supabase uses a certificate chain that Node's default CA store
          // doesn't always validate cleanly; this keeps the connection encrypted
          // without failing on that check. Fine for this kind of project.
          rejectUnauthorized: false,
        },
      },
    })
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: false,
      }
    );

module.exports = sequelize;
