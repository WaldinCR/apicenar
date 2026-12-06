const fs = require('fs');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Role = require('../models/Role');
const Commerce = require('../models/Commerce');
//const CommerceType = require('../models/CommerceType');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');
const { filePath } = require('../middlewares/upload');
const { createToken } = require('../services/token.service');
const { sendActivationEmail } = require('../services/mail.service');

const removeFile = (file) => {
  if (file) fs.unlink(file.path, () => {});
};

// El modelo CommerceType lo crea Perla. Se carga solo al registrar un comercio,
// para que la API arranque aunque ese archivo todavía no exista. esto es provisorio, hasta que Perla haga el modelo y lo suba al repo.
const getCommerceTypeModel = () => {
  try {
    return require('../models/CommerceType');
  } catch (err) {
    if (err.code === 'MODULE_NOT_FOUND' && err.message.split('\n')[0].includes('../models/CommerceType')) return null;
    throw err;
  }
};
//hasta aqui es provi
// POST /api/auth/register-commerce
const registerCommerce = async (req, res) => {
  const { userName, email, password, name, description, phone, openingTime, closingTime, commerceTypeId } = req.body;

  // Si algo falla, se borra el logo recién subido para no dejar archivos huérfanos
  const fail = (status, message) => {
    removeFile(req.file);
    return new AppError(status, message);
  };

  const exists = await User.findOne({
    $or: [{ userName: userName.trim().toLowerCase() }, { email: email.trim().toLowerCase() }],
  });
  if (exists) throw fail(409, 'userName or email already exists');

    const CommerceType = getCommerceTypeModel();
  if (!CommerceType) {
    console.error('Falta el modelo CommerceType (lo crea Perla): src/models/CommerceType.js');
    throw fail(500, 'CommerceType model is not available');
  }
  if (!(await CommerceType.exists({ _id: commerceTypeId, isActive: { $ne: false } }))) { 
    throw fail(400, 'commerceTypeId does not exist');
  }

  const role = await Role.findOne({ name: ROLES.COMMERCE });
  if (!role) throw fail(500, 'Roles not found. Run: npm run seed');

  let user;
  let commerce;
  try {
    user = await User.create({
      firstName: name, // el saludo del sistema usa firstName
      userName,
      email,
      password: await bcrypt.hash(password, 10),
      role: role._id,
      isActive: false, // todo usuario nace inactivo
    });
    commerce = await Commerce.create({
      user: user._id,
      name,
      description,
      phone,
      openingTime,
      closingTime,
      commerceType: commerceTypeId,
      logo: filePath(req.file, 'logos'),
    });
  } catch (err) {
    if (user) await User.deleteOne({ _id: user._id }); // no dejar un usuario sin comercio
    removeFile(req.file);
    throw err; // un valor duplicado (11000) lo convierte el errorHandler en 409
  }

  // Token de activación (24 horas) y correo. Si el correo falla, el registro igual se completa.
  try {
    const token = await createToken(user.id, 'activation', 60 * 24);
    await sendActivationEmail(user.email, name, token);
  } catch (err) {
    console.error('No se pudo enviar el correo de activación:', err.message);
  }

  res.status(201).json({
    message: 'Commerce registered. Check your email to activate your account',
    user: { id: user.id, userName: user.userName, email: user.email, role: ROLES.COMMERCE, isActive: user.isActive },
    commerce: {
      id: commerce.id,
      name: commerce.name,
      description: commerce.description,
      phone: commerce.phone,
      openingTime: commerce.openingTime,
      closingTime: commerce.closingTime,
      commerceTypeId: String(commerce.commerceType),
      logo: commerce.logo,
    },
  });
};

module.exports = { registerCommerce };