const bcrypt = require('bcryptjs');
const { Op, fn, col, literal } = require('sequelize');
const { User, Store, Rating } = require('../models');

// GET /api/admin/dashboard
async function getDashboard(req, res) {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count(),
      Store.count(),
      Rating.count(),
    ]);
    return res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load dashboard', error: err.message });
  }
}

// POST /api/admin/users - create a normal user or admin user
async function createUser(req, res) {
  try {
    const { name, email, address, password, role } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, address, password: hashed, role });

    return res.status(201).json({
      message: 'User created successfully',
      user: { id: user.id, name: user.name, email: user.email, address: user.address, role: user.role },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create user', error: err.message });
  }
}

function buildSort(sortBy, order, allowedFields, fallback = 'name') {
  const field = allowedFields.includes(sortBy) ? sortBy : fallback;
  const direction = order && order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
  return [[field, direction]];
}

// GET /api/admin/users?name=&email=&address=&role=&sortBy=&order=
async function listUsers(req, res) {
  try {
    const { name, email, address, role, sortBy, order } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (email) where.email = { [Op.iLike]: `%${email}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };
    if (role) where.role = role;

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      order: buildSort(sortBy, order, ['name', 'email', 'address', 'role', 'createdAt']),
      include: [
        {
          model: Store,
          as: 'ownedStore',
          attributes: ['id', 'name'],
          include: [{ model: Rating, as: 'ratings', attributes: ['value'] }],
        },
      ],
    });

    const result = users.map((u) => {
      const plain = u.toJSON();
      let rating = null;
      if (plain.ownedStore && plain.ownedStore.ratings && plain.ownedStore.ratings.length > 0) {
        const sum = plain.ownedStore.ratings.reduce((acc, r) => acc + r.value, 0);
        rating = Number((sum / plain.ownedStore.ratings.length).toFixed(2));
      }
      delete plain.ownedStore;
      return { ...plain, rating };
    });

    return res.json({ users: result });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list users', error: err.message });
  }
}

// GET /api/admin/users/:id
async function getUserDetail(req, res) {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Store,
          as: 'ownedStore',
          include: [{ model: Rating, as: 'ratings', attributes: ['value'] }],
        },
      ],
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    const plain = user.toJSON();
    let rating = null;
    if (plain.role === 'STORE_OWNER' && plain.ownedStore && plain.ownedStore.ratings.length > 0) {
      const sum = plain.ownedStore.ratings.reduce((acc, r) => acc + r.value, 0);
      rating = Number((sum / plain.ownedStore.ratings.length).toFixed(2));
    }
    delete plain.ownedStore;

    return res.json({ user: { ...plain, rating } });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load user', error: err.message });
  }
}

// POST /api/admin/stores - create a store, optionally assigning an existing STORE_OWNER user
async function createStore(req, res) {
  try {
    const { name, email, address, ownerId } = req.body;

    const existing = await Store.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'A store with this email already exists' });
    }

    if (ownerId) {
      const owner = await User.findByPk(ownerId);
      if (!owner) return res.status(404).json({ message: 'Owner user not found' });
      if (owner.role !== 'STORE_OWNER') {
        return res.status(400).json({ message: 'Assigned owner must have the STORE_OWNER role' });
      }
    }

    const store = await Store.create({ name, email, address, ownerId: ownerId || null });
    return res.status(201).json({ message: 'Store created successfully', store });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create store', error: err.message });
  }
}

// GET /api/admin/stores?name=&email=&address=&sortBy=&order=
async function listStores(req, res) {
  try {
    const { name, email, address, sortBy, order } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (email) where.email = { [Op.iLike]: `%${email}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };

    const stores = await Store.findAll({
      where,
      order: buildSort(sortBy, order, ['name', 'email', 'address', 'createdAt']),
      include: [{ model: Rating, as: 'ratings', attributes: ['value'] }],
    });

    const result = stores.map((s) => {
      const plain = s.toJSON();
      const ratings = plain.ratings || [];
      const rating =
        ratings.length > 0
          ? Number((ratings.reduce((acc, r) => acc + r.value, 0) / ratings.length).toFixed(2))
          : null;
      delete plain.ratings;
      return { ...plain, rating, ratingCount: ratings.length };
    });

    return res.json({ stores: result });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list stores', error: err.message });
  }
}

// GET /api/admin/store-owners - helper for the "assign owner" dropdown when creating a store
async function listStoreOwners(req, res) {
  try {
    const owners = await User.findAll({
      where: { role: 'STORE_OWNER' },
      attributes: ['id', 'name', 'email'],
      order: [['name', 'ASC']],
    });
    return res.json({ owners });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list store owners', error: err.message });
  }
}

module.exports = {
  getDashboard,
  createUser,
  listUsers,
  getUserDetail,
  createStore,
  listStores,
  listStoreOwners,
};
