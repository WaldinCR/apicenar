const fs = require('fs');
const path = require('path');
const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const { filePath } = require('../middlewares/upload');
const { parseListQuery, buildSearch, paginatedResponse } = require('../utils/paginate');
const { getMyCommerce } = require('../services/orderOps.service');

const view = (p) => ({
  id: p.id,
  name: p.name,
  description: p.description,
  price: p.price,
  image: p.image,
  categoryId: p.category && p.category._id ? String(p.category._id) : String(p.category),
  category: p.category && p.category.name ? { id: String(p.category._id), name: p.category.name } : undefined,
  isActive: p.isActive,
  createdAt: p.createdAt,
});

const removeFile = (rel) => {
  if (rel && rel.startsWith('/uploads/')) fs.unlink(path.join(__dirname, '..', '..', rel), () => {});
};

// La imagen subida se borra si la peticion falla despues de Multer
const failWith = (req, status, message) => {
  if (req.file) fs.unlink(req.file.path, () => {});
  return new AppError(status, message);
};

// La categoria debe ser del comercio autenticado
const assertOwnCategory = async (req, categoryId, commerceId) => {
  const category = await Category.findOne({ _id: categoryId, commerce: commerceId });
  if (!category) throw failWith(req, 400, 'categoryId does not belong to the authenticated commerce');
};

const findOwn = async (id, commerceId) => {
  const product = await Product.findOne({ _id: id, commerce: commerceId }).populate('category', 'name');
  if (!product) throw new AppError(404, 'Product not found');
  return product;
};

// GET /api/products
const list = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id);
  const q = parseListQuery(req.query, { allowedSort: ['name', 'price', 'createdAt'], defaultSort: 'name' });
  const filter = { commerce: commerce._id, ...buildSearch(q.search, ['name', 'description']) };
  if (req.query.categoryId) filter.category = req.query.categoryId;

  const [items, total] = await Promise.all([
    Product.find(filter).sort(q.sort).skip(q.skip).limit(q.limit).populate('category', 'name'),
    Product.countDocuments(filter),
  ]);
  res.json(paginatedResponse(items.map(view), total, q));
};

// GET /api/products/:id
const getById = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id);
  res.json(view(await findOwn(req.params.id, commerce._id)));
};

// POST /api/products  (multipart/form-data, image obligatoria)
const create = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id).catch((e) => { throw failWith(req, e.status || 500, e.message); });
  await assertOwnCategory(req, req.body.categoryId, commerce._id);

  const product = await Product.create({
    commerce: commerce._id,
    category: req.body.categoryId,
    name: req.body.name,
    description: req.body.description,
    price: Number(req.body.price),
    image: filePath(req.file, 'products'),
  });
  await product.populate('category', 'name');
  res.status(201).json(view(product));
};

// PUT /api/products/:id  (multipart/form-data, image opcional: si no llega se conserva la anterior)
const update = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id).catch((e) => { throw failWith(req, e.status || 500, e.message); });
  const product = await Product.findOne({ _id: req.params.id, commerce: commerce._id });
  if (!product) throw failWith(req, 404, 'Product not found');
  await assertOwnCategory(req, req.body.categoryId, commerce._id);

  const oldImage = product.image;
  product.category = req.body.categoryId;
  product.name = req.body.name;
  product.description = req.body.description;
  product.price = Number(req.body.price);
  if (req.file) product.image = filePath(req.file, 'products');
  await product.save();

  if (req.file) removeFile(oldImage);
  await product.populate('category', 'name');
  res.json(view(product));
};

// DELETE /api/products/:id
const remove = async (req, res) => {
  const commerce = await getMyCommerce(req.user.id);
  const product = await Product.findOne({ _id: req.params.id, commerce: commerce._id });
  if (!product) throw new AppError(404, 'Product not found');
  await product.deleteOne();
  removeFile(product.image);
  res.status(204).send();
};

module.exports = { list, getById, create, update, remove };
