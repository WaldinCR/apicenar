const { body, query } = require('express-validator');
const { idParam, listBase } = require('./common.validator');

const favoriteListRules = [
  ...listBase,
  query('sortBy').optional().isIn(['createdAt']).withMessage('sortBy must be createdAt'),
];
const favoriteAddRules = [body('commerceId').isMongoId().withMessage('commerceId is not valid')];
const favoriteCommerceRules = [idParam('commerceId')];

module.exports = { favoriteListRules, favoriteAddRules, favoriteCommerceRules };
