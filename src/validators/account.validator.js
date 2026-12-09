const { body } = require('express-validator');
const { ROLES } = require('../utils/constants');

const personRules = [
  body('firstName').optional().trim().notEmpty().withMessage('firstName cannot be empty'),
  body('lastName').optional().trim().notEmpty().withMessage('lastName cannot be empty'),
  body('phone').optional().trim().notEmpty().withMessage('phone cannot be empty'),
];

const time = (field) =>
  body(field).optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage(`${field} must have the format HH:mm`);

const commerceRules = [
  body('email').optional().trim().isEmail().withMessage('email is not valid'),
  body('phone').optional().trim().notEmpty().withMessage('phone cannot be empty'),
  time('openingTime'),
  time('closingTime'),
];

// Elige las reglas segun el rol del usuario autenticado
const rulesByRole = async (req, _res, next) => {
  const rules = req.user.role === ROLES.COMMERCE ? commerceRules : personRules;
  await Promise.all(rules.map((rule) => rule.run(req)));
  next();
};

module.exports = { rulesByRole };