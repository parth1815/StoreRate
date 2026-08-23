const { body } = require('express-validator');
const { nameRule, emailRule, addressRule, passwordRule } = require('./common.validator');

const signupValidator = [nameRule(), emailRule(), addressRule(), passwordRule()];

const loginValidator = [
  emailRule(),
  body('password').notEmpty().withMessage('Password is required'),
];

const updatePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  passwordRule('newPassword'),
];

module.exports = { signupValidator, loginValidator, updatePasswordValidator };
