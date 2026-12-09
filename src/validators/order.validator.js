const { body, query } = require('express-validator');
const { idParam, listBase } = require('./common.validator');
const { ORDER_STATUSES } = require('../utils/orderStatus');

const orderCreateRules = [
  body('addressId').isMongoId().withMessage('addressId is not valid'),
  body('items').isArray({ min: 1 }).withMessage('items must be an array with at least one item'),
  body('items.*.productId').isMongoId().withMessage('productId is not valid'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('quantity must be an integer greater than 0'),
];
const myOrdersRules = [
  ...listBase,
  query('status').optional().isIn(Object.values(ORDER_STATUSES)).withMessage('status must be Pending, InProgress or Completed'),
  query('sortBy').optional().isIn(['createdAt', 'total']).withMessage('sortBy must be createdAt or total'),
];
const orderIdRules = [idParam('id')];

module.exports = { orderCreateRules, myOrdersRules, orderIdRules };
