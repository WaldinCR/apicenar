const { param, query } = require('express-validator');

const idParam = (name = 'id') => param(name).isMongoId().withMessage(`${name} is not valid`);

const listBase = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be an integer greater than 0'),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('pageSize must be between 1 and 100'),
  query('sortDirection').optional().isIn(['asc', 'desc']).withMessage('sortDirection must be asc or desc'),
];

module.exports = { idParam, listBase };
