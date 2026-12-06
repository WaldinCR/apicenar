const Address = require('../models/Address');
const AppError = require('../utils/AppError');
const { parseListQuery, buildSearch, paginatedResponse } = require('../utils/paginate');

const FIELDS = ['label', 'street', 'sector', 'city', 'reference'];
const pick = (body) => Object.fromEntries(FIELDS.map((f) => [f, body[f]]));
const view = (a) => ({ id: a.id, label: a.label, street: a.street, sector: a.sector, city: a.city, reference: a.reference, createdAt: a.createdAt });

// Siempre se filtra por el cliente del token: una direccion ajena responde 404 como si no existiera
const findOwn = async (req) => {
  const address = await Address.findOne({ _id: req.params.id, client: req.user.id });
  if (!address) throw new AppError(404, 'Address not found');
  return address;
};

// GET /api/addresses
const list = async (req, res) => {
  const q = parseListQuery(req.query, { allowedSort: ['label', 'createdAt'] });
  const filter = { client: req.user.id, ...buildSearch(q.search, ['label', 'street', 'sector', 'city', 'reference']) };
  const [items, total] = await Promise.all([
    Address.find(filter).sort(q.sort).skip(q.skip).limit(q.limit),
    Address.countDocuments(filter),
  ]);
  res.json(paginatedResponse(items.map(view), total, q));
};

// GET /api/addresses/:id
const getOne = async (req, res) => res.json(view(await findOwn(req)));

// POST /api/addresses
const create = async (req, res) => {
  const address = await Address.create({ ...pick(req.body), client: req.user.id });
  res.status(201).json(view(address));
};

// PUT /api/addresses/:id
const update = async (req, res) => {
  const address = await findOwn(req);
  Object.assign(address, pick(req.body));
  await address.save();
  res.json(view(address));
};

// DELETE /api/addresses/:id
const remove = async (req, res) => {
  const address = await findOwn(req);
  await address.deleteOne();
  res.status(204).end();
};

module.exports = { list, getOne, create, update, remove };
