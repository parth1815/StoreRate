const { body } = require('express-validator');

// Shared field rules per the spec:
// Name: 20-60 chars | Address: max 400 chars
// Password: 8-16 chars, at least one uppercase and one special character
// Email: standard email format

const nameRule = (field = 'name') =>
  body(field)
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage('Name must be between 20 and 60 characters');

const emailRule = (field = 'email') =>
  body(field).trim().isEmail().withMessage('Must be a valid email address').normalizeEmail();

const addressRule = (field = 'address') =>
  body(field)
    .trim()
    .isLength({ min: 1, max: 400 })
    .withMessage('Address is required and must be at most 400 characters');

const passwordRule = (field = 'password') =>
  body(field)
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be between 8 and 16 characters')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[!@#$%^&*(),.?":{}|<>_\-+=[\]/~`;']/)
    .withMessage('Password must contain at least one special character');

module.exports = { nameRule, emailRule, addressRule, passwordRule };
