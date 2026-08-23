const { Op } = require('sequelize');
const { Store, Rating } = require('../models');

// GET /api/stores?name=&address=&sortBy=&order=
// Normal user's store listing: overall rating + this user's own submitted rating
async function listStoresForUser(req, res) {
  try {
    const { name, address, sortBy, order } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };

    const allowed = ['name', 'address', 'createdAt'];
    const field = allowed.includes(sortBy) ? sortBy : 'name';
    const direction = order && order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where,
      order: [[field, direction]],
      include: [{ model: Rating, as: 'ratings' }],
    });

    const result = stores.map((s) => {
      const plain = s.toJSON();
      const ratings = plain.ratings || [];
      const overallRating =
        ratings.length > 0
          ? Number((ratings.reduce((acc, r) => acc + r.value, 0) / ratings.length).toFixed(2))
          : null;
      const own = ratings.find((r) => r.userId === req.user.id);
      delete plain.ratings;
      return {
        ...plain,
        overallRating,
        ratingCount: ratings.length,
        userRating: own ? own.value : null,
      };
    });

    return res.json({ stores: result });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list stores', error: err.message });
  }
}

module.exports = { listStoresForUser };
