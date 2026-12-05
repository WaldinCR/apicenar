const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Role = require('../models/Role');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');
const { parseListQuery, buildSearch, paginatedResponse } = require('../utils/paginate');
const { createToken } = require('../services/token.service');
const { sendActivationEmail } = require('../services/mail.service');
const Commerce = require('../models/Commerce');

// Campos del modelo Order (de Perla) que apuntan al cliente y al delivery.
// ACORDAR con Perla estos nombres y el estado 'Completed'; si usa otros, se cambian aquí.
// "commerce" debe guardar el _id del documento Commerce (no el del User).
const ORDER_FIELDS = { client: 'client', delivery: 'delivery', commerce: 'commerce' };

// El modelo Order lo crea Perla. Mientras no exista, las cantidades salen en 0.
const getOrderModel = () => {
  try {
    return require('../models/Order');
  } catch (err) {
    if (err.code === 'MODULE_NOT_FOUND') return null;
    throw err;
  }
};

// Devuelve { "<userId>": cantidad } para los usuarios de la página actual
const countOrders = async (field, userIds, extraMatch = {}) => {
  const Order = getOrderModel();
  if (!Order || userIds.length === 0) return {};
  const rows = await Order.aggregate([
    { $match: { [field]: { $in: userIds }, ...extraMatch } },
    { $group: { _id: `$${field}`, total: { $sum: 1 } } },
  ]);
  return Object.fromEntries(rows.map((r) => [String(r._id), r.total]));
};

const SEARCH_FIELDS = ['firstName', 'lastName', 'userName', 'email', 'phone'];
const SORT_FIELDS = ['firstName', 'lastName', 'userName', 'email', 'phone', 'createdAt'];

const baseUser = (u) => ({
  id: u.id,
  firstName: u.firstName,
  lastName: u.lastName,
  userName: u.userName,
  email: u.email,
  phone: u.phone,
  profileImage: u.profileImage,
  isActive: u.isActive,
});

// Listado paginado de los usuarios de un rol. "extras" agrega campos propios de ese rol.
const listByRole = (roleName, extras) => async (req, res) => {
  const role = await Role.findOne({ name: roleName });
  if (!role) throw new AppError(500, 'Roles not found. Run: npm run seed');

  const q = parseListQuery(req.query, { allowedSort: SORT_FIELDS });
  const filter = { role: role._id, ...buildSearch(q.search, SEARCH_FIELDS) };
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';

  const [users, total] = await Promise.all([
    User.find(filter).sort(q.sort).skip(q.skip).limit(q.limit),
    User.countDocuments(filter),
  ]);

  const extraFor = await extras(users);
  const items = users.map((u) => ({ ...baseUser(u), ...extraFor(u) }));
  res.json(paginatedResponse(items, total, q));
};

const getClients = listByRole(ROLES.CLIENT, async (users) => {
  const counts = await countOrders(ORDER_FIELDS.client, users.map((u) => u._id));
  return (u) => ({ ordersCount: counts[u.id] || 0 });
});

const getDeliveries = listByRole(ROLES.DELIVERY, async (users) => {
  const counts = await countOrders(ORDER_FIELDS.delivery, users.map((u) => u._id), { status: 'Completed' });
  return (u) => ({ deliveredOrdersCount: counts[u.id] || 0, isAvailable: u.isAvailable });
});

const getAdmins = listByRole(ROLES.ADMIN, async () => (u) => ({ cedula: u.cedula, isDefault: u.isDefault }));

// ---------- Administradores ----------

const findAdminOr404 = async (id) => {
  const role = await Role.findOne({ name: ROLES.ADMIN });
  const admin = await User.findOne({ _id: id, role: role._id });
  if (!admin) throw new AppError(404, 'Administrator not found');
  return admin;
};

// El admin por defecto no lo modifica nadie; el admin autenticado no se modifica a sí mismo
const assertCanModify = (req, target) => {
  if (target.isDefault) throw new AppError(403, 'The default administrator cannot be modified');
  if (target.id === req.user.id) throw new AppError(403, 'You cannot modify your own account');
};

const assertUnique = async (userName, email, excludeId) => {
  const filter = { $or: [{ userName: userName.trim().toLowerCase() }, { email: email.trim().toLowerCase() }] };
  if (excludeId) filter._id = { $ne: excludeId };
  if (await User.findOne(filter)) throw new AppError(409, 'userName or email already exists');
};

const adminView = (u) => ({ ...baseUser(u), cedula: u.cedula, isDefault: u.isDefault });

// POST /api/admin/users/admins
const createAdmin = async (req, res) => {
  const { firstName, lastName, userName, email, password, phone, cedula } = req.body;
  await assertUnique(userName, email);

  const role = await Role.findOne({ name: ROLES.ADMIN });
  const user = await User.create({
    firstName,
    lastName,
    userName,
    email,
    phone,
    cedula,
    password: await bcrypt.hash(password, 10),
    role: role._id,
    isActive: false, // como todo usuario: nace inactivo y se activa por correo (o con PATCH /status)
  });

  try {
    const token = await createToken(user.id, 'activation', 60 * 24);
    await sendActivationEmail(user.email, user.firstName, token);
  } catch (err) {
    console.error('No se pudo enviar el correo de activación:', err.message);
  }

  res.status(201).json(adminView(user));
};

// PUT /api/admin/users/admins/:id
const updateAdmin = async (req, res) => {
  const admin = await findAdminOr404(req.params.id);
  assertCanModify(req, admin);

  const { firstName, lastName, userName, email, phone, cedula, password } = req.body;
  await assertUnique(userName, email, admin.id);

  Object.assign(admin, { firstName, lastName, userName, email, phone, cedula });
  if (password) admin.password = await bcrypt.hash(password, 10);
  await admin.save();

  res.json(adminView(admin));
};

// PATCH /api/admin/users/:id/status  (client, delivery, commerce y admins editables)
const updateStatus = async (req, res) => {
  const target = await User.findById(req.params.id).populate('role');
  if (!target) throw new AppError(404, 'User not found');
  assertCanModify(req, target);

  target.isActive = req.body.isActive;
  await target.save();

  res.json({ id: target.id, userName: target.userName, role: target.role.name, isActive: target.isActive });
};

// GET /api/admin/users/commerces
// El estado (isActive) y el correo viven en el User del comercio; el filtro y la búsqueda los cruzan.
const getCommerces = async (req, res) => {
  const role = await Role.findOne({ name: ROLES.COMMERCE });
  if (!role) throw new AppError(500, 'Roles not found. Run: npm run seed');
  const q = parseListQuery(req.query, { allowedSort: ['name', 'phone', 'openingTime', 'closingTime', 'createdAt'] });

  const and = [];
  if (req.query.isActive !== undefined) {
    const ids = await User.distinct('_id', { role: role._id, isActive: req.query.isActive === 'true' });
    and.push({ user: { $in: ids } });
  }
  if (q.search) {
    const userIds = await User.distinct('_id', { role: role._id, ...buildSearch(q.search, ['email']) });
    and.push({ $or: [...buildSearch(q.search, ['name', 'phone']).$or, { user: { $in: userIds } }] });
  }
  const filter = and.length ? { $and: and } : {};

  const [commerces, total] = await Promise.all([
    Commerce.find(filter).populate('user').sort(q.sort).skip(q.skip).limit(q.limit),
    Commerce.countDocuments(filter),
  ]);
  const counts = await countOrders(ORDER_FIELDS.commerce, commerces.map((c) => c._id));

  const items = commerces.map((c) => ({
    id: c.id, // id del Commerce
    userId: c.user ? c.user.id : null, // id que se usa en PATCH /api/admin/users/{id}/status
    name: c.name,
    logo: c.logo,
    ordersCount: counts[c.id] || 0,
    phone: c.phone,
    openingTime: c.openingTime,
    closingTime: c.closingTime,
    email: c.user ? c.user.email : null,
    isActive: c.user ? c.user.isActive : null,
    commerceTypeId: c.commerceType,
  }));
  res.json(paginatedResponse(items, total, q));
};

module.exports = { getClients, getDeliveries, getCommerces, getAdmins, createAdmin, updateAdmin, updateStatus };