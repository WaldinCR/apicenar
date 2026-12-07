const { body, param, query } = require('express-validator');
const { ORDER_STATUSES } = require('../utils/orderStatus');

const idParam = (name = 'id') => param(name).isMongoId().withMessage(`${name} is not valid`);

// Parametros comunes de los listados
const listBase = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be an integer greater than 0'),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('pageSize must be between 1 and 100'),
  query('sortDirection').optional().isIn(['asc', 'desc']).withMessage('sortDirection must be asc or desc'),
];

// ---------- Tipos de comercio ----------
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

// ---------- Direcciones ----------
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

// ---------- Favoritos ----------
const favoriteListRules = [
  ...listBase,
  query('sortBy').optional().isIn(['createdAt']).withMessage('sortBy must be createdAt'),
];
const favoriteAddRules = [body('commerceId').isMongoId().withMessage('commerceId is not valid')];
const favoriteCommerceRules = [idParam('commerceId')];

// ---------- Comercios y catalogo ----------
const commerceListRules = [
  ...listBase,
  query('commerceTypeId').optional().isMongoId().withMessage('commerceTypeId is not valid'),
  query('sortBy').optional().isIn(['name', 'createdAt']).withMessage('sortBy must be name or createdAt'),
];
const commerceCatalogRules = [idParam('id')];

// ---------- Pedidos ----------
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

module.exports = {
  commerceTypeListRules,
  commerceTypeIdRules,
  commerceTypeCreateRules,
  commerceTypeUpdateRules,
  addressListRules,
  addressCreateRules,
  addressUpdateRules,
  addressIdRules,
  favoriteListRules,
  favoriteAddRules,
  favoriteCommerceRules,
  commerceListRules,
  commerceCatalogRules,
  orderCreateRules,
  myOrdersRules,
  orderIdRules,
};
