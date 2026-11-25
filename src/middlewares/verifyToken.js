const jwt = require('jsonwebtoken');
const User = require('../models/User');
require('../models/Role'); // necesario para populate('role')
const AppError = require('../utils/AppError');
const { jwtSecret } = require('../config/env');

// Deja en req.user: { id, userName, role }
module.exports = async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Authentication required');

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret);
  } catch {
    throw new AppError(401, 'Invalid or expired token');
  }

  const user = await User.findById(payload.sub).populate('role');
  if (!user || !user.isActive) throw new AppError(401, 'Invalid or inactive user');

  req.user = { id: user.id, userName: user.userName, role: user.role.name };
  next();
};