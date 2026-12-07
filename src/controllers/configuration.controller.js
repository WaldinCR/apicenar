const Configuration = require('../models/Configuration');
const AppError = require('../utils/AppError');
const { parseListQuery, buildSearch, paginatedResponse } = require('../utils/paginate');

const view = (c) => ({ key: c.key, value: c.value, updatedAt: c.updatedAt });

const list = async (req, res) => {
  const q = parseListQuery(req.query, { allowedSort: ['key', 'createdAt'], defaultSort: 'key' });
  const filter = buildSearch(q.search, ['key']);
  const [items, total] = await Promise.all([
    Configuration.find(filter).sort(q.sort).skip(q.skip).limit(q.limit),
    Configuration.countDocuments(filter),
  ]);
  res.json(paginatedResponse(items.map(view), total, q));
};

const getByKey = async (req, res) => {
  const config = await Configuration.findOne({ key: req.params.key.toUpperCase() });
  if (!config) throw new AppError(404, 'Configuration not found');
  res.json(view(config));
};

const update = async (req, res) => {
  const config = await Configuration.findOneAndUpdate(
    { key: req.params.key.toUpperCase() },
    { value: String(req.body.value).trim() },
    { returnDocument: 'after' }
  );
  if (!config) throw new AppError(404, 'Configuration not found');
  res.json(view(config));
};

module.exports = { list, getByKey, update };
