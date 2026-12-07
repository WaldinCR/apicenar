const { body, param, query } = require('express-validator');

const idParam = [param('id').isMongoId().withMessage('id is not valid')];

const listBase = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be an integer greater than 0'),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('pageSize must be between 1 and 100'),
  query('isActive').optional().isIn(['true', 'false']).withMessage('isActive must be true or false'),
  query('sortDirection').optional().isIn(['asc', 'desc']).withMessage('sortDirection must be asc or desc'),
];

const listRules = [
  ...listBase,
  query('sortBy')
    .optional()
    .isIn(['firstName', 'lastName', 'userName', 'email', 'phone', 'createdAt'])
    .withMessage('sortBy must be firstName, lastName, userName, email, phone or createdAt'),
];

const commerceListRules = [
  ...listBase,
  query('sortBy')
    .optional()
    .isIn(['name', 'phone', 'openingTime', 'closingTime', 'createdAt'])
    .withMessage('sortBy must be name, phone, openingTime, closingTime or createdAt'),
];

const adminFields = [
  body('firstName').trim().notEmpty().withMessage('firstName is required'),
  body('lastName').trim().notEmpty().withMessage('lastName is required'),
  body('userName').trim().notEmpty().withMessage('userName is required'),
  body('email').trim().notEmpty().withMessage('email is required').bail().isEmail().withMessage('email is not valid'),
  body('phone').trim().notEmpty().withMessage('phone is required'),
  body('cedula').optional().trim(),
];

const createAdminRules = [
  ...adminFields,
  body('password').notEmpty().withMessage('password is required').bail().isLength({ min: 6 }).withMessage('password must have at least 6 characters'),
  body('confirmPassword')
    .notEmpty().withMessage('confirmPassword is required').bail()
    .custom((value, { req }) => value === req.body.password).withMessage('confirmPassword must match password'),
];

// En la edición la contraseña es opcional; si viene, debe traer su confirmación
const updateAdminRules = [
  ...idParam,
  ...adminFields,
  body('password').optional({ values: 'falsy' }).isLength({ min: 6 }).withMessage('password must have at least 6 characters'),
  body('confirmPassword')
    .if(body('password').notEmpty())
    .custom((value, { req }) => value === req.body.password).withMessage('confirmPassword must match password'),
];

const statusRules = [
  ...idParam,
  body('isActive').isBoolean().withMessage('isActive must be true or false').toBoolean(),
];

module.exports = { listRules, commerceListRules, createAdminRules, updateAdminRules, statusRules };