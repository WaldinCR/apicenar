const { body } = require('express-validator');

const time = (field) =>
  body(field)
    .notEmpty().withMessage(`${field} is required`).bail()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage(`${field} must have the format HH:mm`);

// Registro de commerce (multipart/form-data)
const registerCommerceRules = [
  body('userName').trim().notEmpty().withMessage('userName is required'),
  body('email').trim().notEmpty().withMessage('email is required').bail().isEmail().withMessage('email is not valid'),
  body('password')
    .notEmpty().withMessage('password is required').bail()
    .isLength({ min: 6 }).withMessage('password must have at least 6 characters'),
  body('confirmPassword')
    .notEmpty().withMessage('confirmPassword is required').bail()
    .custom((value, { req }) => value === req.body.password).withMessage('confirmPassword must match password'),
  body('name').trim().notEmpty().withMessage('name is required'),
  body('description').optional().trim(),
  body('phone').trim().notEmpty().withMessage('phone is required'),
  time('openingTime'),
  time('closingTime'),
  body('commerceTypeId')
    .notEmpty().withMessage('commerceTypeId is required').bail()
    .isMongoId().withMessage('commerceTypeId is not valid'),
  body('logo').custom((_value, { req }) => {
    if (!req.file) throw new Error('logo is required');
    return true;
  }),
];

module.exports = { registerCommerceRules };