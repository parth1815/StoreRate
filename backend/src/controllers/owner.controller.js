const { Store, Rating, User } = require('../models');

// GET /api/owner/dashboard - store owner's own store: raters + average rating
async function getOwnerDashboard(req, res) {
  try {
    const store = await Store.findOne({
      where: { ownerId: req.user.id },
      include: [
        {
          model: Rating,
          as: 'ratings',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
        },
      ],
    });

    if (!store) {
      return res.status(404).json({ message: 'No store is currently assigned to this account' });
    }

    const ratings = store.ratings || [];
    const averageRating =
      ratings.length > 0
        ? Number((ratings.reduce((acc, r) => acc + r.value, 0) / ratings.length).toFixed(2))
        : null;

    const raters = ratings.map((r) => ({
      userId: r.user.id,
      name: r.user.name,
      email: r.user.email,
      rating: r.value,
    }));

    return res.json({
      store: { id: store.id, name: store.name, email: store.email, address: store.address },
      averageRating,
      totalRatings: ratings.length,
      raters,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load dashboard', error: err.message });
  }
}

module.exports = { getOwnerDashboard };
