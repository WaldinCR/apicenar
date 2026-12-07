const { body, param, query } = require('express-validator');

const idParam = (name = 'id') => param(name).isMongoId().withMessage(`${name} is not valid`);

const listBase = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be an integer greater than 0'),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('pageSize must be between 1 and 100'),
  query('sortDirection').optional().isIn(['asc', 'desc']).withMessage('sortDirection must be asc or desc'),
];

// ---------- Categorias ----------
const categoryListRules = [
  ...listBase,
  query('sortBy').optional().isIn(['name', 'createdAt']).withMessage('sortBy must be name or createdAt'),
];
const categoryIdRules = [idParam('id')];
const categoryFields = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('description').trim().notEmpty().withMessage('description is required'),
];
const categoryCreateRules = [...categoryFields];
const categoryUpdateRules = [idParam('id'), ...categoryFields];

// ---------- Productos (multipart: Multer ya dejo los campos en req.body y la imagen en req.file) ----------
const productListRules = [
  ...listBase,
  query('categoryId').optional().isMongoId().withMessage('categoryId is not valid'),
  query('sortBy').optional().isIn(['name', 'price', 'createdAt']).withMessage('sortBy must be name, price or createdAt'),
];
const productIdRules = [idParam('id')];
const productFields = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('description').trim().notEmpty().withMessage('description is required'),
  body('price').notEmpty().withMessage('price is required').bail().isFloat({ min: 0 }).withMessage('price must be a number greater than or equal to 0'),
  body('categoryId').isMongoId().withMessage('categoryId is not valid'),
];
const productCreateRules = [
  ...productFields,
  body('image').custom((_v, { req }) => Boolean(req.file)).withMessage('image is required'),
];
const productUpdateRules = [idParam('id'), ...productFields]; // la imagen es opcional al editar

module.exports = {
  categoryListRules, categoryIdRules, categoryCreateRules, categoryUpdateRules,
  productListRules, productIdRules, productCreateRules, productUpdateRules,
};
