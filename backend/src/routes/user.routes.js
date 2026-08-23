const express = require('express');
const router = express.Router();
const { updatePassword } = require('../controllers/user.controller');
const { updatePasswordValidator } = require('../validators/auth.validator');
const validate = require('../middleware/validate.middleware');
const authenticate = require('../middleware/auth.middleware');

// Any authenticated user (admin, normal user, store owner) can change their own password
router.put('/me/password', authenticate, updatePasswordValidator, validate, updatePassword);

module.exports = router;
