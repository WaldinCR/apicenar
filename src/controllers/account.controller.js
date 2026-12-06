const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');
const { filePath } = require('../middlewares/upload');

// Borra del disco una imagen guardada (ruta tipo "/uploads/profiles/xxx.png")
const removeUploaded = (publicPath) => {
  if (publicPath) fs.unlink(path.join(__dirname, '..', '..', publicPath), () => {});
};

// El modelo Commerce se crea cuando exista CommerceType (Perla). Se carga solo si hace falta.
const getCommerceModel = () => require('../models/Commerce');

const serialize = async (user) => {
  const role = user.role.name;
  const data = {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    userName: user.userName,
    email: user.email,
    phone: user.phone,
    profileImage: user.profileImage,
    role,
    isActive: user.isActive,
  };
  if (role === ROLES.DELIVERY) data.isAvailable = user.isAvailable;
  if (role === ROLES.COMMERCE) data.commerce = await getCommerceModel().findOne({ user: user.id });
  return data;
};

// GET /api/account/me
const getMe = async (req, res) => {
  const user = await User.findById(req.user.id).populate('role');
  res.json(await serialize(user));
};

// PATCH /api/account/me (el contrato cambia según el rol)
const updateMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('role');
    const role = user.role.name;
    const oldFiles = [];

    if (role === ROLES.COMMERCE) {
      const commerce = await getCommerceModel().findOne({ user: user.id });
      if (!commerce) throw new AppError(404, 'Commerce profile not found');

      if (req.body.email !== undefined) user.email = req.body.email;
      for (const field of ['phone', 'openingTime', 'closingTime']) {
        if (req.body[field] !== undefined) commerce[field] = req.body[field];
      }
      if (req.file) {
        oldFiles.push(commerce.logo);
        commerce.logo = filePath(req.file, 'logos');
      }
      await user.save(); // si el email ya existe, Mongo responde 409
      await commerce.save();
    } else {
      // Client y Delivery
      for (const field of ['firstName', 'lastName', 'phone']) {
        if (req.body[field] !== undefined) user[field] = req.body[field];
      }
      if (req.file) {
        oldFiles.push(user.profileImage);
        user.profileImage = filePath(req.file, 'profiles');
      }
      await user.save();
    }

    oldFiles.forEach(removeUploaded); // solo se borra la imagen anterior si todo se guardo bien
    res.json(await serialize(user));
  } catch (err) {
    if (req.file) fs.unlink(req.file.path, () => {}); // no dejar la imagen nueva huerfana
    throw err;
  }
};

module.exports = { getMe, updateMe };