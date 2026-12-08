const { body, query } = require('express-validator');
const { idParam, listBase } = require('./common.validator');

const addressListRules = [
  ...listBase,
  query('sortBy').optional().isIn(['label', 'createdAt']).withMessage('sortBy must be label or createdAt'),
];
const addressFields = ['label', 'street', 'sector', 'city', 'reference'].map((f) =>
  body(f).trim().notEmpty().withMessage(`${f} is required`)
);
const addressCreateRules = [...addressFields];
const addressUpdateRules = [idParam('id'), ...addressFields];
const addressIdRules = [idParam('id')];

module.exports = { addressListRules, addressCreateRules, addressUpdateRules, addressIdRules };
