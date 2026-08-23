require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Store, Rating } = require('../models');
const seedAdminIfNeeded = require('./seedAdmin');

// Sample store owners. "name" must be 20-60 chars to satisfy the User model's validation.
const SAMPLE_OWNERS = [
  {
    name: 'Rajesh Kumar Deshmukh Patil',
    email: 'owner.northside.grocers@example.com',
    address: '12 MG Road, Shivaji Nagar, Pune, Maharashtra 411005',
    password: 'Owner@123',
  },
  {
    name: 'Ananya Venkatesh Subramaniam',
    email: 'owner.blueleaf.cafe@example.com',
    address: '48 Brigade Road, Bengaluru, Karnataka 560025',
    password: 'Owner@123',
  },
  {
    name: 'Vikram Aditya Chowdhury Sen',
    email: 'owner.metro.electronics@example.com',
    address: '7 Park Street, Kolkata, West Bengal 700016',
    password: 'Owner@123',
  },
];

// Sample stores, one per owner above (matched by index).
const SAMPLE_STORES = [
  {
    name: 'Northside Grocers Supermarket',
    email: 'contact@northsidegrocers.example.com',
    address: '12 MG Road, Shivaji Nagar, Pune, Maharashtra 411005',
  },
  {
    name: 'Blue Leaf Cafe and Bakery',
    email: 'hello@blueleafcafe.example.com',
    address: '48 Brigade Road, Bengaluru, Karnataka 560025',
  },
  {
    name: 'Metro Electronics and Appliances',
    email: 'sales@metroelectronics.example.com',
    address: '7 Park Street, Kolkata, West Bengal 700016',
  },
];

// Sample normal users who will submit ratings.
const SAMPLE_USERS = [
  {
    name: 'Neha Ramesh Kulkarni Joshi',
    email: 'neha.kulkarni@example.com',
    address: '22 FC Road, Pune, Maharashtra 411004',
    password: 'User@1234',
  },
  {
    name: 'Arjun Suresh Iyer Nair',
    email: 'arjun.iyer@example.com',
    address: '15 Residency Road, Bengaluru, Karnataka 560025',
    password: 'User@1234',
  },
  {
    name: 'Kavita Manoj Bhattacharya',
    email: 'kavita.bhattacharya@example.com',
    address: '30 Camac Street, Kolkata, West Bengal 700016',
    password: 'User@1234',
  },
  {
    name: 'Sameer Ahmed Siddiqui Khan',
    email: 'sameer.siddiqui@example.com',
    address: '9 Linking Road, Mumbai, Maharashtra 400050',
    password: 'User@1234',
  },
  {
    name: 'Pooja Vinod Chavan Deshpande',
    email: 'pooja.deshpande@example.com',
    address: '5 Koregaon Park, Pune, Maharashtra 411001',
    password: 'User@1234',
  },
];

// user index -> [ { storeIndex, value } ] — a handful of ratings spread across stores,
// deliberately uneven so average ratings differ per store.
const SAMPLE_RATINGS = [
  { userIdx: 0, storeIdx: 0, value: 5 },
  { userIdx: 0, storeIdx: 1, value: 4 },
  { userIdx: 1, storeIdx: 0, value: 4 },
  { userIdx: 1, storeIdx: 2, value: 3 },
  { userIdx: 2, storeIdx: 1, value: 5 },
  { userIdx: 2, storeIdx: 2, value: 2 },
  { userIdx: 3, storeIdx: 0, value: 3 },
  { userIdx: 3, storeIdx: 1, value: 5 },
  { userIdx: 3, storeIdx: 2, value: 4 },
  { userIdx: 4, storeIdx: 0, value: 5 },
  { userIdx: 4, storeIdx: 2, value: 5 },
];

async function findOrCreateUser({ name, email, address, password, role }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) return existing;

  const hashed = await bcrypt.hash(password, 10);
  return User.create({ name, email, address, password: hashed, role });
}

async function seedSampleData() {
  // Owners first (stores reference them), then their stores.
  const owners = [];
  for (const o of SAMPLE_OWNERS) {
    owners.push(await findOrCreateUser({ ...o, role: 'STORE_OWNER' }));
  }

  const stores = [];
  for (let i = 0; i < SAMPLE_STORES.length; i++) {
    const s = SAMPLE_STORES[i];
    let store = await Store.findOne({ where: { email: s.email } });
    if (!store) {
      store = await Store.create({ ...s, ownerId: owners[i] ? owners[i].id : null });
      console.log(`Seeded store: ${store.name}`);
    }
    stores.push(store);
  }

  // Normal users who will submit ratings.
  const users = [];
  for (const u of SAMPLE_USERS) {
    users.push(await findOrCreateUser({ ...u, role: 'NORMAL_USER' }));
  }

  // Ratings — one per (user, store) pair, upserted so re-running the seed is safe.
  for (const r of SAMPLE_RATINGS) {
    const user = users[r.userIdx];
    const store = stores[r.storeIdx];
    if (!user || !store) continue;

    const [rating, created] = await Rating.findOrCreate({
      where: { userId: user.id, storeId: store.id },
      defaults: { value: r.value },
    });
    if (!created) {
      rating.value = r.value;
      await rating.save();
    }
  }

  console.log(`Seeded ${owners.length} store owners, ${stores.length} stores, ${users.length} normal users, ${SAMPLE_RATINGS.length} ratings.`);
}

module.exports = seedSampleData;

// Allow running directly: npm run seed:data
if (require.main === module) {
  sequelize
    .sync()
    .then(seedAdminIfNeeded) // make sure the admin account exists too
    .then(seedSampleData)
    .then(() => sequelize.close())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
