const { body } = require('express-validator');

const loginRules = [
  body('userNameOrEmail').trim().notEmpty().withMessage('userNameOrEmail is required'),
  body('password').notEmpty().withMessage('password is required'),
];

// Registro de client y de delivery (multipart/form-data)
const registerRules = [
  body('firstName').trim().notEmpty().withMessage('firstName is required'),
  body('lastName').trim().notEmpty().withMessage('lastName is required'),
  body('userName').trim().notEmpty().withMessage('userName is required'),
  body('email').trim().notEmpty().withMessage('email is required').bail().isEmail().withMessage('email is not valid'),
  body('password').notEmpty().withMessage('password is required').bail().isLength({ min: 6 }).withMessage('password must have at least 6 characters'),
  body('confirmPassword')
    .notEmpty().withMessage('confirmPassword is required').bail()
    .custom((value, { req }) => value === req.body.password).withMessage('confirmPassword must match password'),
  body('phone').trim().notEmpty().withMessage('phone is required'),
  body('profileImage').custom((_value, { req }) => {
    if (!req.file) throw new Error('profileImage is required');
    return true;
  }),
];

const confirmEmailRules = [body('token').trim().notEmpty().withMessage('token is required')];

const forgotPasswordRules = [
  body('userNameOrEmail').trim().notEmpty().withMessage('userNameOrEmail is required'),
];

const resetPasswordRules = [
  body('token').trim().notEmpty().withMessage('token is required'),
  body('password').notEmpty().withMessage('password is required').bail().isLength({ min: 6 }).withMessage('password must have at least 6 characters'),
  body('confirmPassword')
    .notEmpty().withMessage('confirmPassword is required').bail()
    .custom((value, { req }) => value === req.body.password).withMessage('confirmPassword must match password'),
];

module.exports = { loginRules, registerRules, confirmEmailRules, forgotPasswordRules, resetPasswordRules }
