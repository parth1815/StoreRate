const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth.middleware');
const authorize = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');
const { listStoresForUser } = require('../controllers/store.controller');
const { submitRating } = require('../controllers/rating.controller');
const { submitRatingValidator } = require('../validators/rating.validator');

// Normal users browse stores and submit ratings
router.get('/', authenticate, authorize('NORMAL_USER'), listStoresForUser);
router.post(
  '/:storeId/ratings',
  authenticate,
  authorize('NORMAL_USER'),
  submitRatingValidator,
  validate,
  submitRating
);

module.exports = router;
