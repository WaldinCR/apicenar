const { body, query } = require('express-validator');
const { idParam, listBase } = require('./common.validator');

const commerceTypeListRules = [
  ...listBase,
  query('sortBy').optional().isIn(['name', 'createdAt']).withMessage('sortBy must be name or createdAt'),
  query('isActive').optional().isIn(['true', 'false']).withMessage('isActive must be true or false'),
];
const commerceTypeIdRules = [idParam('id')];
const commerceTypeCreateRules = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('description').optional().trim(),
  // el icono llega por multipart y Multer lo deja en req.file
  body('icon').custom((_v, { req }) => Boolean(req.file)).withMessage('icon is required'),
];
const commerceTypeUpdateRules = [
  idParam('id'),
  body('name').trim().notEmpty().withMessage('name is required'),
  body('description').optional().trim(),
  body('isActive').optional().isBoolean().withMessage('isActive must be true or false').toBoolean(),
];

module.exports = { commerceTypeListRules, commerceTypeIdRules, commerceTypeCreateRules, commerceTypeUpdateRules };
