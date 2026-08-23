const { body } = require('express-validator');
const { nameRule, emailRule, addressRule, passwordRule } = require('./common.validator');

// Admin creating a user (normal user or admin)
const createUserValidator = [
  nameRule(),
  emailRule(),
  addressRule(),
  passwordRule(),
  body('role')
    .isIn(['ADMIN', 'NORMAL_USER', 'STORE_OWNER'])
    .withMessage('Role must be one of ADMIN, NORMAL_USER, STORE_OWNER'),
];

module.exports = { createUserValidator };
