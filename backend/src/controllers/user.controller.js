const bcrypt = require('bcryptjs');
const { User } = require('../models');

// PUT /api/users/me/password - any logged-in user updates their own password
async function updatePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ message: 'Password updated successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update password', error: err.message });
  }
}

module.exports = { updatePassword };
