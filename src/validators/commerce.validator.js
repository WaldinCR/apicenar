const { query } = require('express-validator');
const { idParam, listBase } = require('./common.validator');

const commerceListRules = [
  ...listBase,
  query('commerceTypeId').optional().isMongoId().withMessage('commerceTypeId is not valid'),
  query('sortBy').optional().isIn(['name', 'createdAt']).withMessage('sortBy must be name or createdAt'),
];
const commerceCatalogRules = [idParam('id')];

module.exports = { commerceListRules, commerceCatalogRules };
