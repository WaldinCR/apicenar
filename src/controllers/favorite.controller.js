const Favorite = require('../models/Favorite');
const Commerce = require('../models/Commerce');
const AppError = require('../utils/AppError');
const { parseListQuery, buildSearch, paginatedResponse } = require('../utils/paginate');
const { getActiveCommerceUserIds, findActiveCommerce } = require('../services/commerce.service');

// GET /api/favorites
const list = async (req, res) => {
  const q = parseListQuery(req.query, { allowedSort: ['createdAt'] });

  // Solo comercios activos (y que coincidan con la busqueda por nombre, si viene)
  const commerceIds = await Commerce.distinct('_id', {
    user: { $in: await getActiveCommerceUserIds() },
    ...buildSearch(q.search, ['name']),
  });
  const filter = { client: req.user.id, commerce: { $in: commerceIds } };

  const [favorites, total] = await Promise.all([
    Favorite.find(filter).sort(q.sort).skip(q.skip).limit(q.limit).populate('commerce', 'name logo commerceType'),
    Favorite.countDocuments(filter),
  ]);

  const items = favorites
    .filter((f) => f.commerce)
    .map((f) => ({
      id: f.id,
      commerceId: f.commerce.id,
      name: f.commerce.name,
      logo: f.commerce.logo,
      commerceTypeId: f.commerce.commerceType,
      isFavorite: true,
      createdAt: f.createdAt,
    }));
  res.json(paginatedResponse(items, total, q));
};

// POST /api/favorites/:commerceId
const add = async (req, res) => {
  const commerce = await Commerce.findById(req.params.commerceId).lean();
  if (!commerce) throw new AppError(404, 'Commerce not found');
  if (!(await findActiveCommerce(commerce._id))) throw new AppError(400, 'Commerce is not active');

  try {
    const favorite = await Favorite.create({ client: req.user.id, commerce: commerce._id });
    res.status(201).json({ id: favorite.id, commerceId: String(commerce._id), name: commerce.name, isFavorite: true });
  } catch (err) {
    if (err.code === 11000) throw new AppError(409, 'The commerce is already in your favorites');
    throw err;
  }
};

// DELETE /api/favorites/:commerceId
const remove = async (req, res) => {
  // Se filtra por cliente: nadie puede quitar favoritos ajenos
  const result = await Favorite.deleteOne({ client: req.user.id, commerce: req.params.commerceId });
  if (!result.deletedCount) throw new AppError(404, 'Favorite not found');
  res.status(204).end();
};

module.exports = { list, add, remove };
