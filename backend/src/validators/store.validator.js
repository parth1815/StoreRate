const { body } = require('express-validator');
const { nameRule, emailRule, addressRule } = require('./common.validator');

const createStoreValidator = [
  nameRule(),
  emailRule(),
  addressRule(),
  body('ownerId').optional({ nullable: true }).isInt().withMessage('ownerId must be an integer'),
];

module.exports = { createStoreValidator };
