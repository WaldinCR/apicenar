const { body, param, query } = require('express-validator');
const { ORDER_STATUSES } = require('../utils/orderStatus');

const idParam = (name = 'id') => param(name).isMongoId().withMessage(`${name} is not valid`);

const listBase = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be an integer greater than 0'),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('pageSize must be between 1 and 100'),
  query('sortDirection').optional().isIn(['asc', 'desc']).withMessage('sortDirection must be asc or desc'),
];

const orderListRules = [
  ...listBase,
  query('status').optional().isIn(Object.values(ORDER_STATUSES)).withMessage('status must be Pending, InProgress or Completed'),
  query('sortBy').optional().isIn(['createdAt', 'total']).withMessage('sortBy must be createdAt or total'),
];
const orderIdRules = [idParam('id')];

const configListRules = [
  ...listBase,
  query('sortBy').optional().isIn(['key', 'createdAt']).withMessage('sortBy must be key or createdAt'),
];
const configKeyRules = [param('key').trim().notEmpty().withMessage('key is required')];
const configUpdateRules = [
  param('key').trim().notEmpty().withMessage('key is required'),
  body('key')
    .optional()
    .custom((v, { req }) => String(v).toUpperCase() === String(req.params.key).toUpperCase())
    .withMessage('key in the body must match the key in the URL'),
  body('value').exists({ checkNull: true }).withMessage('value is required').bail().trim().notEmpty().withMessage('value is required'),
  body('value').custom((v, { req }) => {
    if (String(req.params.key).toUpperCase() !== 'ITBIS') return true;
    const n = Number(v);
    return v !== '' && Number.isFinite(n) && n >= 0 && n <= 100;
  }).withMessage('ITBIS must be a number between 0 and 100'),
];

module.exports = { orderListRules, orderIdRules, configListRules, configKeyRules, configUpdateRules };
