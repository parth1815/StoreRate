const { Store, Rating } = require('../models');

// POST /api/stores/:storeId/ratings - submit or update (upsert) a rating
async function submitRating(req, res) {
  try {
    const { storeId } = req.params;
    const { value } = req.body;

    const store = await Store.findByPk(storeId);
    if (!store) return res.status(404).json({ message: 'Store not found' });

    const [rating, created] = await Rating.findOrCreate({
      where: { userId: req.user.id, storeId },
      defaults: { value },
    });

    if (!created) {
      rating.value = value;
      await rating.save();
    }

    return res.status(created ? 201 : 200).json({
      message: created ? 'Rating submitted' : 'Rating updated',
      rating,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit rating', error: err.message });
  }
}

module.exports = { submitRating };
