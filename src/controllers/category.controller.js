const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const { parseListQuery, buildSearch, paginatedResponse } = require('../utils/paginate');
const { getMyCommerce } = require('../services/orderOps.service');

const view = (c, count = 0) => ({
  id: c.id,
  name: c.name,
  description: c.description,
  productsCount: count,
  createdAt: c.createdAt,
});

// Cantidad de productos por categoria, en una sola consulta
const countsFor = async (ids) => {
  const rows = await Product.aggregate([
    { $match: { category: { $in: ids } } },
    { $group: { _id: '$category', n: { $sum: 1 } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), r.n]));
};

// El comercio solo ve y edita sus propias categorias
const findOwn = async (id, commerceId) => {
  const category = await Category.findOne({ _id: id, commerce: commerceId });
  if (!category) throw new AppError(404, 'Category not found');
  return category;
};

// GET /api/categories
const list = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id);
  const q = parseListQuery(req.query, { allowedSort: ['name', 'createdAt'], defaultSort: 'name' });
  const filter = { commerce: commerce._id, ...buildSearch(q.search, ['name', 'description']) };

  const [items, total] = await Promise.all([
    Category.find(filter).sort(q.sort).skip(q.skip).limit(q.limit),
    Category.countDocuments(filter),
  ]);
  const counts = await countsFor(items.map((c) => c._id));
  res.json(paginatedResponse(items.map((c) => view(c, counts.get(String(c._id)) || 0)), total, q));
};

// GET /api/categories/:id
const getById = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id);
  const category = await findOwn(req.params.id, commerce._id);
  const counts = await countsFor([category._id]);
  res.json(view(category, counts.get(String(category._id)) || 0));
};

// POST /api/categories
const create = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id);
  const category = await Category.create({
    commerce: commerce._id,
    name: req.body.name,
    description: req.body.description,
  });
  res.status(201).json(view(category, 0));
};

// PUT /api/categories/:id
const update = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id);
  const category = await findOwn(req.params.id, commerce._id);
  category.name = req.body.name;
  category.description = req.body.description;
  await category.save();
  const counts = await countsFor([category._id]);
  res.json(view(category, counts.get(String(category._id)) || 0));
};

// DELETE /api/categories/:id  (si tiene productos asociados, se bloquea con 400)
const remove = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id);
  const category = await findOwn(req.params.id, commerce._id);
  const products = await Product.countDocuments({ category: category._id });
  if (products > 0) throw new AppError(400, 'The category has associated products. Delete or move them first');
  await category.deleteOne();
  res.status(204).send();
};

module.exports = { list, getById, create, update, remove };
