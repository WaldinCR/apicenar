const fs = require('fs');
const CommerceType = require('../models/CommerceType');
const Commerce = require('../models/Commerce');
const AppError = require('../utils/AppError');
const escapeRegex = require('../utils/escapeRegex');
const { ROLES } = require('../utils/constants');
const { parseListQuery, buildSearch, paginatedResponse } = require('../utils/paginate');
const { filePath } = require('../middlewares/upload');
const { deleteCommerceTypeCascade } = require('../services/commerceTypeCascade.service');

const path = require('path');
const removeUploaded = (p) => p && fs.unlink(path.join(__dirname, '..', '..', p), () => {});
const discardUpload = (req) => {
  if (req.file) fs.unlink(req.file.path, () => {});
};

const findOr404 = async (id) => {
  const type = await CommerceType.findById(id);
  if (!type) throw new AppError(404, 'Commerce type not found');
  return type;
};

// Nombre repetido sin importar mayusculas
const assertNameFree = async (name, excludeId) => {
  const taken = await CommerceType.exists({
    name: new RegExp(`^${escapeRegex(name.trim())}$`, 'i'),
    ...(excludeId && { _id: { $ne: excludeId } }),
  });
  if (taken) throw new AppError(409, 'A commerce type with that name already exists');
};

const adminView = (t, commercesCount) => ({
  id: t.id,
  name: t.name,
  description: t.description,
  icon: t.icon,
  isActive: t.isActive,
  ...(commercesCount !== undefined && { commercesCount }),
  createdAt: t.createdAt,
});
const clientView = (t) => ({ id: t.id, name: t.name, icon: t.icon });

// GET /api/commerce-types   (Admin ve todo con contador; Client solo los activos, con nombre e icono)
const list = async (req, res) => {
  const isAdmin = req.user.role === ROLES.ADMIN;
  const q = parseListQuery(req.query, { allowedSort: ['name', 'createdAt'], defaultSort: 'name' });
  if (!req.query.sortBy && !req.query.sortDirection) q.sort = { name: 1 };

  const filter = buildSearch(q.search, isAdmin ? ['name', 'description'] : ['name']);
  if (!isAdmin) filter.isActive = { $ne: false };
  else if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';

  const [types, total] = await Promise.all([
    CommerceType.find(filter).sort(q.sort).skip(q.skip).limit(q.limit),
    CommerceType.countDocuments(filter),
  ]);

  let items;
  if (isAdmin) {
    const counts = await Commerce.aggregate([
      { $match: { commerceType: { $in: types.map((t) => t._id) } } },
      { $group: { _id: '$commerceType', total: { $sum: 1 } } },
    ]);
    const byType = Object.fromEntries(counts.map((c) => [String(c._id), c.total]));
    items = types.map((t) => adminView(t, byType[t.id] || 0));
  } else {
    items = types.map(clientView);
  }
  res.json(paginatedResponse(items, total, q));
};

// GET /api/commerce-types/:id   (Admin)
const getOne = async (req, res) => {
  const type = await findOr404(req.params.id);
  res.json(adminView(type, await Commerce.countDocuments({ commerceType: type._id })));
};

// POST /api/commerce-types   (Admin, multipart/form-data)
const create = async (req, res) => {
  try {
    await assertNameFree(req.body.name);
    const type = await CommerceType.create({
      name: req.body.name,
      description: req.body.description,
      icon: filePath(req.file, 'commerce-types'),
    });
    res.status(201).json(adminView(type, 0));
  } catch (err) {
    discardUpload(req); // no dejar la imagen huerfana
    throw err;
  }
};

// PUT /api/commerce-types/:id   (Admin, multipart/form-data; el icono es opcional)
const update = async (req, res) => {
  try {
    const type = await findOr404(req.params.id);
    await assertNameFree(req.body.name, type._id);

    const oldIcon = type.icon;
    type.name = req.body.name;
    if (req.body.description !== undefined) type.description = req.body.description;
    if (req.body.isActive !== undefined) type.isActive = req.body.isActive;
    if (req.file) type.icon = filePath(req.file, 'commerce-types'); // sin archivo se conserva el icono actual
    await type.save();

    if (req.file) removeUploaded(oldIcon); // el icono viejo se borra solo si todo se guardo bien
    res.json(adminView(type, await Commerce.countDocuments({ commerceType: type._id })));
  } catch (err) {
    discardUpload(req);
    throw err;
  }
};

// DELETE /api/commerce-types/:id   (Admin, hard delete en cascada)
const remove = async (req, res) => {
  const type = await findOr404(req.params.id);
  await deleteCommerceTypeCascade(type);
  res.status(204).end();
};

module.exports = { list, getOne, create, update, remove };
