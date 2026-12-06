const AppError = require('../utils/AppError');

// Uso: router.get('/', verifyToken, authorizeRoles('Client'), controlador)
module.exports = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) throw new AppError(403, 'Forbidden');
  next();
};