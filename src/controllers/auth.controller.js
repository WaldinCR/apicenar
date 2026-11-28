const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Role = require('../models/Role');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');
const { jwtSecret, jwtExpiresIn } = require('../config/env');
const { filePath } = require('../middlewares/upload');
const { createToken, consumeToken } = require('../services/token.service');
const { sendActivationEmail } = require('../services/mail.service');

const removeFile = (file) => {
  if (file) fs.unlink(file.path, () => {});
};

// POST /api/auth/login
const login = async (req, res) => {
  const id = req.body.userNameOrEmail.trim().toLowerCase();
  const user = await User.findOne({ $or: [{ userName: id }, { email: id }] })
    .select('+password')
    .populate('role');

  const validPassword = user && (await bcrypt.compare(req.body.password, user.password));
  if (!validPassword) throw new AppError(401, 'Invalid credentials');

  // Cuenta inactiva: no entra aunque la contraseña sea correcta
  if (!user.isActive) {
    throw new AppError(401, 'Account is inactive. Confirm your email or contact an administrator');
  }

  const token = jwt.sign({ sub: user.id, userName: user.userName }, jwtSecret, { expiresIn: jwtExpiresIn });
  const { exp } = jwt.decode(token);

  res.json({
    token,
    expiresAt: new Date(exp * 1000).toISOString(),
    user: { id: user.id, userName: user.userName, email: user.email, role: user.role.name },
  });
};

// Registro de client o de delivery (la lógica es la misma, cambia el rol)
const registerAs = (roleName) => async (req, res) => {
  const { firstName, lastName, userName, email, password, phone } = req.body;

  const exists = await User.findOne({
    $or: [{ userName: userName.trim().toLowerCase() }, { email: email.trim().toLowerCase() }],
  });
  if (exists) {
    removeFile(req.file);
    throw new AppError(409, 'userName or email already exists');
  }

  const role = await Role.findOne({ name: roleName });
  if (!role) {
    removeFile(req.file);
    throw new AppError(500, 'Roles not found. Run: npm run seed');
  }

  const user = await User.create({
    firstName,
    lastName,
    userName,
    email,
    phone,
    password: await bcrypt.hash(password, 10),
    profileImage: filePath(req.file, 'profiles'),
    role: role._id,
    isActive: false, // todo usuario nace inactivo
    isAvailable: true, // solo importa para Delivery: nace libre
  });

  // Token de activación (vale 24 horas) y correo. Si el correo falla, el registro igual se completa.
  try {
    const token = await createToken(user.id, 'activation', 60 * 24);
    await sendActivationEmail(user.email, user.firstName, token);
  } catch (err) {
    console.error('No se pudo enviar el correo de activación:', err.message);
  }

  res.status(201).json({
    message: 'User registered. Check your email to activate your account',
    user: { id: user.id, userName: user.userName, email: user.email, role: roleName, isActive: user.isActive },
  });
};

// POST /api/auth/confirm-email
const confirmEmail = async (req, res) => {
  const doc = await consumeToken(req.body.token, 'activation'); // 404 o 400 si no sirve
  await User.findByIdAndUpdate(doc.user, { isActive: true });
  res.json({ message: 'Account activated' });
};

module.exports = {
  login,
  registerClient: registerAs(ROLES.CLIENT),
  registerDelivery: registerAs(ROLES.DELIVERY),
  confirmEmail,
};