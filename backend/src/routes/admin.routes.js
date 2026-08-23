const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth.middleware');
const authorize = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');
const { createUserValidator } = require('../validators/user.validator');
const { createStoreValidator } = require('../validators/store.validator');
const {
  getDashboard,
  createUser,
  listUsers,
  getUserDetail,
  createStore,
  listStores,
  listStoreOwners,
} = require('../controllers/admin.controller');

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', getDashboard);

router.get('/users', listUsers);
router.get('/users/:id', getUserDetail);
router.post('/users', createUserValidator, validate, createUser);

router.get('/stores', listStores);
router.post('/stores', createStoreValidator, validate, createStore);
router.get('/store-owners', listStoreOwners);

module.exports = router;
